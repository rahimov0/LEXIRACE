import WidgetKit
import SwiftUI

private let groupId = "group.tr.rahimov.lexirace"

struct Card: Codable {
    let w: String
    let m: String
    var p: String? = nil
    var t: String? = nil
}

private func loadCards(_ key: String) -> [Card] {
    guard let s = UserDefaults(suiteName: groupId)?.string(forKey: key),
          let data = s.data(using: .utf8),
          let cards = try? JSONDecoder().decode([Card].self, from: data) else { return [] }
    return cards
}

struct WordEntry: TimelineEntry {
    let date: Date
    let card: Card?
    var de: Bool = false
}

struct Provider: TimelineProvider {
    let key: String
    var de: Bool { key == "deck_de" }
    private var sample: Card {
        de ? Card(w: "der Hund", m: "Köpek; evcil hayvan", p: "Pl. die Hunde", t: "isim")
           : Card(w: "address", m: "Adres; bir yerin konum bilgisi", p: "/əˈdres/", t: "isim")
    }

    func placeholder(in context: Context) -> WordEntry {
        WordEntry(date: Date(), card: sample, de: de)
    }

    func getSnapshot(in context: Context, completion: @escaping (WordEntry) -> Void) {
        completion(WordEntry(date: Date(), card: loadCards(key).first ?? sample, de: de))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<WordEntry>) -> Void) {
        let cards = loadCards(key)
        let now = Date()
        var entries: [WordEntry] = []
        if cards.isEmpty {
            entries.append(WordEntry(date: now, card: nil, de: de))
        } else {
            let step: TimeInterval = 30 * 60
            let n = min(cards.count, 48)
            let start = Int(now.timeIntervalSince1970 / step) % cards.count
            for k in 0..<n {
                let c = cards[(start + k) % cards.count]
                entries.append(WordEntry(date: now.addingTimeInterval(Double(k) * step), card: c, de: de))
            }
        }
        let end = now.addingTimeInterval(Double(max(entries.count, 1)) * 30 * 60)
        completion(Timeline(entries: entries, policy: .after(end)))
    }
}

private let bgColor = Color(red: 0.24, green: 0.17, blue: 0.15)
private let cream = Color(red: 1.0, green: 0.93, blue: 0.88)

struct WordView: View {
    @Environment(\.widgetFamily) var family
    let entry: WordEntry

    private var isHome: Bool { family == .systemSmall || family == .systemMedium }

    @ViewBuilder var content: some View {
        switch family {
        case .accessoryInline:
            Text(entry.card.map { "\($0.w) · \($0.m)" } ?? (entry.de ? "Almanca kartların boş" : "LexiRace kartların boş"))
        case .accessoryRectangular:
            VStack(alignment: .leading, spacing: 1) {
                HStack(alignment: .firstTextBaseline, spacing: 5) {
                    Text(entry.card?.w ?? (entry.de ? "Almanca kartların boş" : "Kartların boş"))
                        .font(.system(size: 15, weight: .bold))
                        .lineLimit(1)
                        .widgetAccentable()
                    if let p = entry.card?.p, !p.isEmpty {
                        Text(p).font(.system(size: 11)).lineLimit(1).minimumScaleFactor(0.7).opacity(0.8)
                    }
                }
                if let t = entry.card?.t, !t.isEmpty {
                    Text(t).font(.system(size: 10, weight: .semibold)).opacity(0.7)
                }
                Text(entry.card?.m ?? (entry.de ? "Almanca öğrenirken kartlara kelime ekle" : "Kaçırdığın kelimeleri kartlara ekle"))
                    .font(.system(size: 11))
                    .lineLimit(2)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        default:
            VStack(spacing: 6) {
                Spacer(minLength: 0)
                Text(entry.de ? (entry.card?.w ?? "Almanca kartların boş") : (entry.card?.w ?? "Kartların boş").uppercased())
                    .font(.system(size: 22, weight: .bold))
                    .foregroundColor(cream)
                    .minimumScaleFactor(0.5)
                    .lineLimit(1)
                if let p = entry.card?.p, !p.isEmpty {
                    Text(p).font(.system(size: 13)).foregroundColor(cream.opacity(0.75)).lineLimit(1).minimumScaleFactor(0.7)
                }
                if let t = entry.card?.t, !t.isEmpty {
                    Text(t.uppercased()).font(.system(size: 10, weight: .bold)).foregroundColor(Color(red: 0.88, green: 0.64, blue: 0.24)).kerning(1)
                }
                Text(entry.card?.m ?? (entry.de ? "Almanca öğrenirken kartlara kelime ekle, burada görünsün." : "Oyun sonunda kaçırdığın kelimeleri kartlara ekle, burada görünsün."))
                    .font(.system(size: 15))
                    .foregroundColor(cream.opacity(0.9))
                    .multilineTextAlignment(.center)
                    .minimumScaleFactor(0.7)
                    .lineLimit(4)
                Spacer(minLength: 0)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
        }
    }

    var body: some View {
        if #available(iOS 17.0, *) {
            content.containerBackground(for: .widget) {
                if isHome { bgColor } else { Color.clear }
            }
        } else {
            ZStack {
                if isHome { bgColor }
                content.padding()
            }
        }
    }
}

struct LexiWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "LexiWordWidget", provider: Provider(key: "deck")) { entry in
            WordView(entry: entry)
        }
        .configurationDisplayName("Kelime Kartı · İngilizce")
        .description("İngilizce kartların sırayla görünür.")
        .supportedFamilies([.accessoryInline, .accessoryRectangular, .systemSmall, .systemMedium])
    }
}

struct LexiWidgetDE: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "LexiWordWidgetDE", provider: Provider(key: "deck_de")) { entry in
            WordView(entry: entry)
        }
        .configurationDisplayName("Kelime Kartı · Almanca")
        .description("Almanca kartların sırayla görünür.")
        .supportedFamilies([.accessoryInline, .accessoryRectangular, .systemSmall, .systemMedium])
    }
}

@main
struct LexiWidgetBundle: WidgetBundle {
    var body: some Widget {
        LexiWidget()
        LexiWidgetDE()
    }
}
