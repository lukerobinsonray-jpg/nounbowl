# Noun Bowl for iPhone

The web game wrapped as a native iPhone app with Capacitor. Bundle ID: `com.lukerobinsonray.nounbowl`.

You need a Mac with Xcode, Node 24 or later, and a paid Apple Developer account to put it on TestFlight or the App Store.

1. In this folder: `npm install`, then `npx cap sync ios`, then `npx cap open ios`.
2. In Xcode, select the App target, open Signing & Capabilities, and choose your team.
3. Run it on your iPhone once to check it.
4. Product > Archive, then Distribute App > App Store Connect.
5. In App Store Connect, use the text in `App Store listing.md` and the pictures in `screenshots`.

This project was generated on Linux, so it hasn't been compiled in Xcode yet.
