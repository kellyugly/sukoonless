# Sukoonless for iPhone and Android

Both apps are [Capacitor](https://capacitorjs.com) shells around the live website
(`https://sukoonless.vercel.app`). A change pushed to the website shows up in the
apps too, with no new app release. They need an internet connection; without one
they show `www/offline.html`.

## Set up once

```
cd mobile
npm install
```

## Android

Needs Android Studio (it includes Java and the Android SDK).

```
npm run sync
npm run android        # opens the project in Android Studio, then press Run
```

For Google Play, build a signed App Bundle (Build > Generate Signed Bundle) with
your own signing key. A Google Play developer account is needed.

## iPhone

Needs a Mac with Xcode.

```
npm run sync
npm run ios            # opens the project in Xcode
```

The project already uses the scene-based start-up that current Xcode requires (`SceneDelegate.swift`).
Built and launched in the iPhone simulator. In Xcode choose your team under Signing & Capabilities, then press Run. For the
App Store you need an Apple Developer Program membership. Apple often rejects
apps that are only a website in a shell (guideline 4.2), so expect to add
something app-only (for example notifications) before submitting.

## Known limits

- Songs play through YouTube and stop when the app goes to the background.
- Saved songs and sets are kept separately in the app and in the browser.
- Picture downloads from the share screens may not work inside the app.
