# My Cursor Studio

A browser-based Windows cursor set maker. Background removal and cursor composition run locally in the user's browser; no paid image-generation API key is required.

## Run

- Node.js 20.9+
- `npm install`
- `npm run dev`

The first background-removal run downloads model/WASM assets (approximately 40 MB for the quantized model) from IMG.LY. Images are processed in the browser. This project uses `@imgly/background-removal` under its AGPL-3.0 license; review license obligations before commercial distribution.

The 17 cursor roles are composed from the extracted character image with browser canvas. The pixel-art effect is a simple pixelated render, not generative AI character redraw. Animated cursors use a subtle whole-image pulse, not independently animated limbs.
