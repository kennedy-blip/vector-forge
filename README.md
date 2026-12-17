# VECTOR-FORGE

Offline-first vector studio prototype (v1.0.0), built with Vue 3.5, Vite and plain JavaScript. Open the workspace and draw on its empty 1440 × 900 frame immediately. Local designs are kept in one IndexedDB database with exactly five stores: `documents`, `nodes`, `assets`, `revisions`, and `vaultState`. The production browser build loads the user-configured Home Beacon third-party client; local development and the native Android app do not. Home Beacon is an external service and its script may make network requests under its own behavior; VECTOR-FORGE design data remains locally stored and is not configured to sync to Supabase.

## Run

- Requires Node 22.
- `npm ci`
- `npm run dev`
- `npm test`
- `npm run build`

Vite writes static output to `dist/`; `vercel.json` configures SPA fallback and baseline security headers. The restrictive CSP and headers should be reviewed if the app's actual hosting needs change. No TypeScript compiler or native toolchain is part of the web build. Android uses the Capacitor 6.2.4 runtime/platform project, Java 17 and Gradle wrapper (Capacitor CLI 8.7.1 is used for build-time sync and generated Gradle targets are patched back to Java 17) (`npm run android:sync`, `npm run android:debug`); a local Android SDK and Java 17 are required for local APK builds.

## APK CI and releases

The GitHub Actions workflow runs TypeScript rejection first, then web tests/build and Android `testDebugUnitTest`/`assembleDebug` on branch/PR/tag builds. Publishing a GitHub prerelease for a `v*` tag attaches a verified APK that CI verifies using `apksigner` and `aapt` (`com.vectorforge.app`), plus a SHA-256 checksum and manifest. That artifact is explicitly **debug-signed**, not production-signed. The repository contains no release keystore. See [FEATURE_STATUS.md](FEATURE_STATUS.md) for the detailed implementation audit.

## Working features in this repository

Blank artboard, interactive rectangle/ellipse/line/frame drawing, text insertion, object selection and property editing, keyboard nudging, undo/redo, local IndexedDB persistence, SVG/PNG/JSON export, limited SVG import for basic primitives and normalized paths with a visible sanitization summary, theme/outline/grid controls, responsive device-frame preview, and local vault counts. The pure JavaScript modules include affine matrices, cubic Bézier bounds/length/curvature/flattening/nearest-point helpers, a complete SVG path-command normalizer, deterministic basic path optimization, snap tie-breaking, canonical SHA-256, basic color contrast, layout, and spring integration.

The app is an early implementation and is **not** a complete desktop-class vector editor. In particular, full Pen/Node curve authoring, deterministic polygon booleans, complete WCAG CSS color support, local-font outline conversion, components/variants, token modes, backup encryption/restore, CRDT/relay sync, Rust/Go parity engines, WebGL underlay, and exhaustive accessibility/E2E coverage are not implemented. UI panels identify unsupported workflows rather than representing them as complete. SVG import supports basic primitives and path data only; transforms, gradients, text, defs/use, and other advanced SVG constructs are not imported. The service worker caches the same-origin shell, but full airplane-mode behavior has not been E2E verified. Formats `.fig`, `.ai`, `.sketch`, `.eps`, `.cdr`, `.psd`, PDF, and CMYK/spot workflows are not included.

The Desktop | Mobile APK Frame Preview is a responsive preview of the live app, not an installed APK and not a grant of native Android permissions. Local browser IndexedDB data is not encrypted at rest. The theme selector and simulator are local presentation tools; a generated simulator sheet modifies the current working scene and can be undone.

## Source policy and audit

All authored web application code is JavaScript, Vue SFC, and CSS; the Capacitor entry activity is Java 17. `npm run build` runs a guard rejecting TypeScript source, followed by `scripts/audit-source.mjs`, which writes actual line/byte counts to `src/generated/source-audit.json`. The actual source mix is intentionally far from Champion Stack B because the Rust/Go engines and GLSL are not included.

## Security headers

`vercel.json` uses a same-origin CSP with no object embedding, no remote script or style source, and `wasm-unsafe-eval` only to permit optional WASM instantiation (none is currently shipped). `connect-src` permits same-origin plus HTTPS and loopback development endpoints, but the application currently makes no relay requests. SVG imports are parsed as XML and never inserted into the live DOM; the importer is deliberately limited and should not be treated as a general SVG compatibility layer.

## Third-party resources

See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Runtime dependencies are installed from the npm lockfile and bundled locally.
