# Star Academy iOS wrapper

This folder holds the native iOS wrapper for Star Academy: Dino Reading.

The web game itself is the repository root. The Xcode project expects those web files at `StarAcademy/Web`, next to the Swift sources in `ios/StarAcademy/`. Copy the root web files (`index.html`, `css`, `js`, `audio`, `fonts`, `icons`, `manifest.webmanifest`, and `sw.js`) into `ios/StarAcademy/Web` before building.

The app icon is stored as base64 at `ios/icon-b64/AppIcon-1024.png.b64`. Restore it with:

```sh
mkdir -p ios/StarAcademy/Assets.xcassets/AppIcon.appiconset
base64 -d ios/icon-b64/AppIcon-1024.png.b64 > ios/StarAcademy/Assets.xcassets/AppIcon.appiconset/AppIcon-1024.png
```

Privacy policy: https://mbcnetwork.github.io/dino-reading/privacy.html
