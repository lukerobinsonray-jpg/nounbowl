import SwiftUI
import Capacitor

/// Tells the app when the game has drawn its first frame, so the launch picture can be lifted.
final class NounBowlViewController: CAPBridgeViewController {
    var onReady: () -> Void = {}

    override func viewDidLoad() {
        super.viewDidLoad()
        check(triesLeft: 100)
    }

    private func check(triesLeft: Int) {
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.05) { [weak self] in
            guard let self else { return }
            guard triesLeft > 0 else { return self.onReady() }
            guard let web = self.webView else { return self.check(triesLeft: triesLeft - 1) }
            web.evaluateJavaScript("window.nounBowlShown === true") { result, _ in
                if (result as? Bool) == true { self.onReady() } else { self.check(triesLeft: triesLeft - 1) }
            }
        }
    }

    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }
}

public struct CapacitorView: UIViewControllerRepresentable {
    var onReady: () -> Void = {}

    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        let controller = NounBowlViewController()
        controller.onReady = onReady
        return controller
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}
