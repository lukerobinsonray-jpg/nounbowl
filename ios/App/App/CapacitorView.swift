import SwiftUI
import Capacitor

/// Keeps the launch picture up until the game has drawn its first frame, so there's never a blank screen.
final class NounBowlViewController: CAPBridgeViewController {
    private var cover: UIImageView?
    private var watcher: NSKeyValueObservation?

    override func viewDidLoad() {
        super.viewDidLoad()
        let picture = UIImageView(image: UIImage(named: "Splash"))
        picture.contentMode = .scaleAspectFill
        picture.frame = view.bounds
        picture.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        view.addSubview(picture)
        cover = picture
        watcher = webView?.observe(\.isLoading, options: [.new]) { [weak self] web, _ in
            if !web.isLoading { DispatchQueue.main.asyncAfter(deadline: .now() + 0.12) { self?.uncover() } }
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + 5) { [weak self] in self?.uncover() }
    }

    private func uncover() {
        cover?.removeFromSuperview()
        cover = nil
        watcher = nil
    }

    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }
    override var prefersHomeIndicatorAutoHidden: Bool { true }
}

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        NounBowlViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}
