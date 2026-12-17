# U/GRND — static profile site

Open `index.html` locally, or publish the folder contents to a GitHub Pages repository.

## Files
- `index.html` — four profile cards and the audio control
- `profiles/*.html` — individual placeholder profile pages
- `css/style.css` — punk-inspired styling, responsive layout, cursor effects
- `js/effects.js` — click splashes and fading cursor trail
- `js/audio.js` — synthesized sine tone with a smooth repeating frequency curve

## Audio tuning
At the top of `js/audio.js`, edit:
- `LOOP_SECONDS` — cycle duration in seconds (600 = 10 minutes; 300–900 = 5–15 minutes)
- `BASE_HZ` — central frequency/pitch
- `CURVE_DEPTH` — how far the pitch moves around the central frequency

The equation is:
`f(t) = BASE_HZ * 2^(CURVE_DEPTH * sin(2πt / LOOP_SECONDS))`

The audio starts only after the visitor presses **START AUDIO**, because browsers block unsolicited audio playback. It uses Web Audio API and should work in current Chromium, Firefox, and Safari browsers.

## Images
The four animal portraits are remotely loaded from Unsplash image URLs. Internet access is required to display them. Replace the `img src` values in `index.html` if you prefer other images or self-hosted assets.

## GitHub Pages
Upload the contents of this folder to the repository root (or configure Pages to serve this folder). Keep the relative paths unchanged.