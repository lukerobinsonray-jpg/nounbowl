import SwiftUI
import Capacitor

@main
struct CapacitorApp: App {
    @UIApplicationDelegateAdaptor(AppDelegate.self) var appDelegate

    @State private var ready = false

    var body: some Scene {
        WindowGroup {
            CapacitorView(onReady: { ready = true })
                .ignoresSafeArea()
                .overlay {
                    // the launch picture stays up until the game is on screen
                    if !ready {
                        Color(red: 1, green: 194 / 255, blue: 26 / 255)
                            .overlay(Image("Splash").resizable().scaledToFill())
                            .ignoresSafeArea()
                    }
                }
                .onOpenURL { url in
                    SceneDelegateProxy.shared.handle(openURL: url)
                }
                .onContinueUserActivity(NSUserActivityTypeBrowsingWeb) { activity in
                    SceneDelegateProxy.shared.handle(userActivity: activity)
                }
        }
    }
}
