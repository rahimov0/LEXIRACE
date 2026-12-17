import Foundation
import Capacitor
import AVFoundation
import UIKit

/// Uygulamanın tek ses oturumunu (AVAudioSession) ve telaffuzu (AVSpeechSynthesizer) yerel olarak yönetir.
/// WebView'in speechSynthesis'i konuşma tanımadan sonra oturumu bozuyordu (sessizlik + arka plan sesinin kısılması).
@objc(LexiAudioPlugin)
public class LexiAudioPlugin: CAPPlugin, CAPBridgedPlugin, AVSpeechSynthesizerDelegate {
    public let identifier = "LexiAudioPlugin"
    public let jsName = "LexiAudio"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "reset", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "speak", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "warm", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stopSpeak", returnType: CAPPluginReturnPromise)
    ]

    private let synth = AVSpeechSynthesizer()
    private var pending: CAPPluginCall?

    override public func load() {
        synth.delegate = self
        let nc = NotificationCenter.default
        nc.addObserver(self, selector: #selector(interrupted(_:)), name: AVAudioSession.interruptionNotification, object: nil)
        nc.addObserver(self, selector: #selector(mediaReset), name: AVAudioSession.mediaServicesWereResetNotification, object: nil)
        nc.addObserver(self, selector: #selector(becameActive), name: UIApplication.didBecomeActiveNotification, object: nil)
        playback()
        // ilk telaffuz gecikmesini önlemek için motoru ısıt
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.8) { [weak self] in
            guard let self = self else { return }
            let u = AVSpeechUtterance(string: "a"); u.volume = 0
            self.synth.speak(u)
        }
    }

    /// Çalma oturumu: hoparlör, diğer seslerle karışır, kısma (duck) yok.
    private func playback() {
        let s = AVAudioSession.sharedInstance()
        try? s.setCategory(.playback, mode: .default, options: [.mixWithOthers])
        try? s.setActive(true)
    }

    @objc private func interrupted(_ n: Notification) {
        guard let v = n.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt,
              AVAudioSession.InterruptionType(rawValue: v) == .ended else { return }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.2) { self.playback() }
    }
    @objc private func mediaReset() { playback() }
    @objc private func becameActive() { playback() }

    /// Mikrofon/konuşma tanıma bittikten sonra oturumu temiz bir çalma oturumuna döndürür.
    @objc func reset(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            let s = AVAudioSession.sharedInstance()
            self.synth.stopSpeaking(at: .immediate)
            try? s.setActive(false, options: .notifyOthersOnDeactivation)
            self.playback()
            call.resolve()
        }
    }

    /// Seçili dilin sesini önceden yükler (ilk telaffuzdaki gecikmeyi, özellikle Almanca'da, önler). Sessiz konuşur.
    @objc func warm(_ call: CAPPluginCall) {
        let lang = call.getString("lang") ?? "en-US"
        let vid = call.getString("voice")
        DispatchQueue.main.async {
            if !self.synth.isSpeaking && self.pending == nil {
                let u = AVSpeechUtterance(string: "a")
                u.voice = self.voice(id: vid, lang: lang)
                u.volume = 0
                self.synth.speak(u)
            }
            call.resolve()
        }
    }

    @objc func stopSpeak(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            self.synth.stopSpeaking(at: .immediate)
            call.resolve()
        }
    }

    private func voice(id: String?, lang: String) -> AVSpeechSynthesisVoice? {
        if let id = id, !id.isEmpty, let v = AVSpeechSynthesisVoice(identifier: id) { return v }
        let all = AVSpeechSynthesisVoice.speechVoices().filter { $0.language == lang }
        if let q = all.sorted(by: { $0.quality.rawValue > $1.quality.rawValue }).first { return q }
        return AVSpeechSynthesisVoice(language: lang)
    }

    @objc func speak(_ call: CAPPluginCall) {
        let text = call.getString("text") ?? ""
        let lang = call.getString("lang") ?? "en-US"
        let rate = call.getDouble("rate") ?? 0.9
        let vid = call.getString("voice")
        DispatchQueue.main.async {
            if let p = self.pending { self.pending = nil; self.bridge?.releaseCall(p); p.resolve(["done": false]) }
            if self.synth.isSpeaking || self.synth.isPaused { self.synth.stopSpeaking(at: .immediate) }
            if text.isEmpty { call.resolve(["done": false]); return }
            self.playback()
            let u = AVSpeechUtterance(string: text)
            u.voice = self.voice(id: vid, lang: lang)
            u.rate = Float(max(0.25, min(0.6, 0.5 * rate)))
            u.volume = 1
            u.preUtteranceDelay = 0
            self.bridge?.saveCall(call)
            self.pending = call
            self.synth.speak(u)
        }
    }

    private func finish(_ ok: Bool) {
        if let p = pending { pending = nil; bridge?.releaseCall(p); p.resolve(["done": ok]) }
    }
    public func speechSynthesizer(_ s: AVSpeechSynthesizer, didFinish u: AVSpeechUtterance) { if u.volume == 0 { return }; finish(true) }
    public func speechSynthesizer(_ s: AVSpeechSynthesizer, didCancel u: AVSpeechUtterance) { if u.volume == 0 { return }; finish(false) }
}
