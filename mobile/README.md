# Sukoonless for Android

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

There is no iPhone app. Apple only allows installing an app on other people's phones through the App Store, which costs $99 a year. iPhone and iPad users add the website to their Home Screen from Safari instead (see the /app/ page).

## Known limits

- Songs play through YouTube and stop when the app goes to the background.
- Saved songs and sets are kept separately in the app and in the browser.
- Picture downloads from the share screens may not work inside the app.
