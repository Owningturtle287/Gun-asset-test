# Gun Asset Test · Asset Review Studio

[Open the live studio](https://owningturtle287.github.io/Gun-asset-test/) · [Verified GitHub Pages deployment](https://github.com/Owningturtle287/Gun-asset-test/actions/runs/50124752353)

An installable WebGL 2 studio for browser-based art review. This first release includes an original nonfunctional scanner prop, a neutral studio, and a cobblestone courtyard inspired by warm directional sunlight and cool shaded facades. It is not a firearm training simulator and does not reproduce a real firearm. The source references are not part of this repository.

## Run locally

Requires Node.js 22.12+ (or Node.js 24+).

```sh
npm ci
npm run lint
npm test
npm run build
npm run preview
```

Open the URL printed by Vite. Use the production preview to exercise the offline service worker. Desktop and iPhone modes adjust graphics budgets without resetting the current camera or loaded asset. Startup always offers both modes. Use **Save to device** for installation help and wait for **Offline demo ready** before expecting the built-in studio to work without a network. For iPhone, use Safari's **Share → Add to Home Screen → Add**.

## Review tools

- Orbit, pinch/scroll zoom, pan, keyboard orbit, reset, turntable and clean PNG capture.
- Neutral and outdoor lighting, movable key, exposure, wireframe, flat/base-color preview and surface normals.
- Local self-contained GLB 2.0 import (30 MB maximum). External resource links and unsupported required extensions, including Draco compression, are rejected. Imported models are not uploaded, cached for offline use or restored after a reload.
- Measured canvas FPS and WebGL draw/triangle counts. These are not GPU timings or performance promises.
- No external art files or private inputs ship with the project. The procedural courtyard, scanner and app icons are original; Three.js is MIT-licensed.

## Deploy

In repository **Settings → Pages**, select **GitHub Actions** as the source. **Verify and deploy demo** runs lint, tests and the production build on pull requests, then deploys after a push to `main` (or a manual run on `main`). The successful deploy job's environment URL is the published link. The production build precaches a content-addressed inventory, including the deferred renderer bundle. Version replacement is explicit through **Update app**.

## Release limits

This release is a visual-review baseline, not the full original brief: no WebGPU, native Unreal build, shooting range, operational weapon animation, spatial audio, synced A/B comparisons or advanced mesh validation. Browser preview proportions and mobile budgets do not establish physical iPhone compatibility or graphics throughput. Verify touch, rotation, saved-icon relaunch and offline mode on a real iPhone before claiming device acceptance.
