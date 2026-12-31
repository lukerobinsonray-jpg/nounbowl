# Noun Bowl for iPhone

The game wrapped as a native iPhone app with Capacitor. Bundle ID: `com.lukerobinsonray.nounbowl`.

It builds and runs on GitHub's Macs every time this branch changes (Xcode 26, simulated iPhone). It hasn't been signed or uploaded to Apple yet, because that needs a paid Apple Developer account.

## Send it to Apple without a Mac

1. Join the Apple Developer Program.
2. In the GitHub repository, open Settings > Secrets and variables > Actions and add four secrets: `APPLE_TEAM_ID`, `ASC_KEY_ID`, `ASC_ISSUER_ID` and `ASC_KEY_P8` (the whole text of the key file). The key is a team key with the Admin role, made in App Store Connect under Users and Access > Integrations.
3. Open Actions > Send Noun Bowl to Apple > Run workflow. The first run registers the app ID and stops.
4. In App Store Connect, make the app: Apps > + > New App, pick `com.lukerobinsonray.nounbowl`, SKU `nounbowl-1`.
5. Run it again. The build shows up under TestFlight after Apple processes it.
6. Paste in the text from `App Store listing.md`, add the screenshots, choose the build and submit.

## Or with a Mac

You need Xcode, Node 24 or later and the same paid account.

1. In this folder: `npm install`, then `npx cap sync ios`, then `npx cap open ios`.
2. In Xcode, select the App target, open Signing & Capabilities, and choose your team.
3. Run it on your iPhone once to check it.
4. Product > Archive, then Distribute App > App Store Connect.
