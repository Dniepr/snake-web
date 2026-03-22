# Snake (web / PWA)

Classic Snake with a modern canvas look, tuned for phones and **Android Chrome**. Install it from the browser (**Add to Home screen**) for a standalone, offline-capable app after the first load.

## Requirements

- [Node.js](https://nodejs.org/) 18+ (includes `npm`)

## Setup

```bash
npm install
```

### PWA icons

Green placeholder PNGs are already in `public/`. To regenerate them (needs Python 3):

```bash
npm run generate:icons
```

## Development

```bash
npm run dev
```

Open the printed local URL. On your phone, use the machine’s LAN IP and the same port (for example `http://192.168.1.10:5173`) so the device can reach the dev server.

## Production build

```bash
npm run build
npm run preview
```

Static output is in `dist/`. Deploy `dist/` to any static host, or serve it locally and open the URL on Android.

## Android: install as an app

1. Open the site in **Chrome** on your Android device.
2. Tap the menu (**⋮**) → **Add to Home screen** / **Install app** (wording varies by version).
3. Launch from the home screen; it runs in standalone display mode with the theme color from the manifest.

After one successful load, the service worker caches the shell so the game can work **offline** (as with typical PWAs).

## Controls

- **Swipe** on the game area (or drag with the mouse on desktop).
- **On-screen D-pad** at the bottom.
- **Keyboard**: arrow keys or **W A S D**; **Space** toggles pause (when a run is active).

## Project structure

- `src/game.ts` — grid, snake, food, collisions, scoring, speed ramp.
- `src/render.ts` — canvas drawing (grid, snake, food pulse, eat flash).
- `src/input.ts` — keyboard, swipe, D-pad.
- `src/storage.ts` — best score in `localStorage`.
- `src/main.ts` — loop, HUD, overlays, PWA registration.
- `vite.config.ts` — [vite-plugin-pwa](https://vite-pwa-org.netlify.app/) manifest and Workbox caching.

## Optional next step

To ship a real **APK** or publish on Google Play, add [Capacitor](https://capacitorjs.com/) on top of `npm run build` and open the project in Android Studio.
