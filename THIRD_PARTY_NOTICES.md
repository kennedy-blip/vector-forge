# Third-party notices

## Web runtime and build dependencies

- **Vue 3.5.47** — MIT License — https://github.com/vuejs/core
- **Vite 6.4.6** — MIT License — https://github.com/vitejs/vite
- **@vitejs/plugin-vue 5.2.4** — MIT License — https://github.com/vitejs/vite
- **Capacitor Core 6.2.4 and Android 6.2.4** — MIT License — https://github.com/ionic-team/capacitor
- **Capacitor CLI 8.7.1** — MIT License — https://github.com/ionic-team/capacitor. The newer CLI is used only for build-time `cap sync`; the bundled runtime/platform remain 6.2.4. This split keeps the CLI toolchain's transitive archive dependencies on patched releases; `cap sync android` is followed by `scripts/patch-capacitor-java.mjs` to keep generated project compile targets at Java 17. The sync-and-patch step was verified locally.

Exact npm dependency graph is recorded in `package-lock.json`. Packages are installed from npm and bundled locally by Vite; the app has no CDN runtime dependencies.

## Android build tooling and scaffold

- **Gradle Wrapper / Gradle 8.14.3** — Apache License 2.0 — https://github.com/gradle/gradle
- **Android Gradle Plugin 8.13.0 and AndroidX dependencies** — Apache License 2.0 / licenses included with the Android SDK artifacts — https://developer.android.com
- `android/` platform scaffolding, default generated launcher/splash resources, and `MainActivity.java` are produced from the Capacitor Android template and then configured for this app. No external icon pack or font is bundled. The default generated launcher artwork is a placeholder, not a VECTOR-FORGE commissioned icon.

No OFL font, `opentype.js`, `fflate`, or QR generator is included in the current build.
