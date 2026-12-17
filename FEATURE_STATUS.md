# Implementation audit (this repository state)

This is a feature-by-feature implementation inventory, not a claim of desktop-editor parity. `npm test` covers the pure JavaScript math helpers listed below; it is not a browser end-to-end suite.

| Area | Status | What is present / what is missing |
|---|---|---|
| Initial document and scene | Implemented, basic | Starts with a blank page and 1440×900 frame. No bundled artwork. |
| Rectangles, ellipses, lines, frames, text | Partial | Drag creation and basic SVG/PNG serialization. No full transforms, masks, gradients, effects, or text layout. |
| Pen drawing | Partial | Click points produce editable-in-scene polyline geometry, not cubic Bézier pen handles or node editing. |
| SVG import | Partial | Strict XML parse, strips/reports active content and URL/event attributes, imports basic primitives and normalized paths. No transforms, gradients, text/tspan, defs/use semantics, or full unsupported-element audit. |
| SVG path math | Implemented in JS module, unit-tested | Absolute normalized M/L/C/Z representation; relative/repeated commands, smooth commands, Q/T elevation, and A arc conversion. Not Rust-mirrored and not all hostile/malformed parser edge cases have a dedicated test. |
| Bézier utilities | Partial JS module | Evaluation, splitting, bounds, length, curvature, inflection roots, flattening, and nearest point; limited JS unit tests only. |
| Path optimization | Partial | Precision rounding and forward-collinear line collapse, in a selected-path drawer. No whole-document metadata/defs/primitive optimizer. |
| Smart snapping | Partial math only | Deterministic axis guide tie-break utility. Not connected to canvas interaction. |
| Canonical SHA-256 | Partial | Key-sorted JSON and WebCrypto digest helper, unit-tested. Not used to verify document imports or backup archives. |
| Color, contrast, layout | Partial | Basic color parser, contrast, and 1D layout helpers. Not complete CSS named-color/HSL parsing, token modes, or a full contrast matrix. |
| Persistence | Partial | Single IndexedDB database with five stores and basic document/node save. No explicit multi-version migration, robust operation history, backups, or browser IDB integration test. |
| Themes, roles, preview | Partial | Local theme and role selectors and responsive live-app device frame. Some presentation choices are not comprehensive or persistent. |
| Offline behavior | Partial | Same-origin versioned service worker shell cache, not a verified airplane-mode E2E test. |
| Android shell | Implemented build scaffold | Capacitor Android 6.2.4, Java 17 MainActivity, app ID, wrapper, web asset sync via CLI 8.7.1, debug APK CI build. No native file-IO plugin/SAF workflows and no production signing key. |
| Release artifact | Honest debug release only | Tag pipeline verifies APK signature and `com.vectorforge.app`, writes a real SHA-256 manifest, and attaches a prerelease debug APK. This is not a production-signed release. |
| Rust/Go engines and parity | Not implemented | No Rust geometry core, Go relay, shared parity vectors, or parity CI jobs. |
| Booleans, CRDT sync, relay, backup encryption, fonts/outlines, components/tokens | Not implemented | These workflows are not shipped. |

## APK release-tag flow

Publishing a GitHub prerelease for a `v*` tag runs the Android job. CI builds the web assets, runs Capacitor sync, runs Android unit tests, assembles the Gradle debug APK, verifies its signature and package ID, computes SHA-256 from the actual APK, and attaches the APK/manifest/checksum to a GitHub **prerelease**. The installed artifact is debug-signed. A proper production release requires a team-managed signing key and a separately reviewed release-signing setup; this repository does not fabricate or embed one.
