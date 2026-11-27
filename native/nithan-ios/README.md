# Nithan for iOS

A Capacitor wrapper around the web app in `public/nithan/`. The web app is
the source of truth; `npm run sync` copies it into the Xcode project.

## Put it on TestFlight

On a Mac with Xcode and an Apple Developer account:

1. **Create the app record once.** In App Store Connect, go to Apps, then +,
   then New App. Platform iOS, name "Nithan", bundle ID `dev.ryrydev.nithan`
   (register it under Certificates, Identifiers & Profiles first if it isn't
   offered, or change `appId` in `capacitor.config.json` and the bundle ID in
   Xcode to one you own).
2. **Sign in to Xcode** with that account: Xcode > Settings > Accounts.
3. **Build and upload:**

   ```bash
   cd native/nithan-ios
   TEAM_ID=YOURTEAMID ./testflight.sh
   ```

4. In App Store Connect > TestFlight, add yourself under Internal Testing.
   Internal testers can install right away; external testers need a short
   Beta App Review first.

To run it in the simulator instead: `npm install && npm run sync && npm run open`,
then press Run in Xcode.

## Notes

- Audio uses iOS's built-in Thai voice (Kanya). Better voices can be
  downloaded in Settings > Accessibility > Spoken Content > Voices > Thai.
- Fonts load from Google Fonts; offline, iOS falls back to its own Thai font.
- The icon source is `resources/icon.html`; `resources/icon-1024.png` is the render.
