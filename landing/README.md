# WhatInside landing page

One file, `index.html`: no build step. nginx serves it at `/`; the API, admin and `/health/` keep their own paths.

- **Text and colours:** edit `index.html` directly. Colours are the variables at the top.
- **Android download:** copy the built APK to the server as `landing/whatinside.apk`, then set
  `LINKS.android = '/whatinside.apk'` near the bottom of `index.html`. Until then the page says "coming soon".
- **iPhone:** put the App Store or TestFlight link in `LINKS.ios`.
- **Reviews:** the Reviews section is hidden until you add real customer reviews to the `REVIEWS` list near the
  bottom of `index.html`. Once the list has at least one review, the section and its menu link appear.
- **Motion:** the animations are in the `Motion` part of the styles and of the script in `index.html` (no library).
  Visitors whose device is set to reduce motion see the page without them.
- **Preview:** open `index.html` in a browser.
