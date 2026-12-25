import Foundation
import Capacitor
import WidgetKit
import StoreKit

@objc(WidgetBridgePlugin)
public class WidgetBridgePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "WidgetBridgePlugin"
    public let jsName = "WidgetBridge"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "setDeck", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "requestReview", returnType: CAPPluginReturnPromise)
    ]

    @objc func setDeck(_ call: CAPPluginCall) {
        let json = call.getString("json") ?? "[]"
        let key = call.getString("key") == "deck_de" ? "deck_de" : "deck"
        if let d = UserDefaults(suiteName: "group.tr.rahimov.lexirace") {
            d.set(json, forKey: key)
        }
        WidgetCenter.shared.reloadAllTimelines()
        call.resolve()
    }

    /// App Store puanlama penceresi. Gösterip göstermemeye iOS karar verir (yılda en fazla 3 kez).
    @objc func requestReview(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            if let scene = UIApplication.shared.connectedScenes
                .first(where: { $0.activationState == .foregroundActive }) as? UIWindowScene {
                SKStoreReviewController.requestReview(in: scene)
            }
            call.resolve()
        }
    }
}
