# Windows development locations

The PowerShell helpers read optional machine-local paths from `.tools/development-paths.json`. This file is ignored by Git, together with signing keys, local health records and build outputs. Keep private paths out of tracked configuration.

For a checkout on another drive, a minimal configuration looks like:

```json
{
  "projectRoot": "D:\\Codex\\Trifelle",
  "previewBuildRoot": "D:\\ct-android",
  "storeBuildRoot": "D:\\ct-store",
  "tempDirectory": "D:\\Codex\\Trifelle-Temp",
  "pnpmStoreDir": "D:\\Codex\\Trifelle\\.pnpm-store"
}
```

Use short physical native build paths because CMake/Ninja resolve directory aliases. `projectRoot` supplies the canonical checkout path when a helper is opened through an old compatibility junction. The preview and store caches must be separate from the checkout, and existing caches must have the matching `.cycle-tracker-build.json` owner marker. A build cache cannot be a drive root, an ancestor of the checkout, or a directory inside it.

Additional optional absolute paths are `androidSdk`, `javaHome`, `gradleUserHome`, `androidUserHome`, `nodeRuntime` (the directory containing `bin/node.exe` and `node_modules/pnpm`), and `npmCache`. The helper applies these only to the current process and its children; it does not edit system or user environment variables. Explicit `-SdkPath` and `-JdkPath` build arguments take precedence. Without local configuration, the original installation defaults still work.

After moving an existing installation:

1. Stop its previews/builds. Copy the complete checkout, including `.git`, ignored `.tools`, signing material and private artifacts. Check file contents before removing originals; a Git clone does not preserve ignored files.
2. Preserve or consolidate existing artifact junctions deliberately. Keep a compatibility junction at the old checkout path when existing chats or shortcuts still use it.
3. Verify and move the dedicated native build caches. Update their owner markers to the canonical checkout; retain the store marker's `variant: "store"`.
4. Set local paths, regenerate dependency metadata if required, and rerun `scripts/pnpm.ps1 check`. Check SDK/JDK discovery and Gradle startup before another native build. Generated CMake outputs can contain old absolute paths and should be regenerated for the new build root.
5. Verify retained APK checksums and signing identity. Continue using the separate APK handoff directory in `.tools/android-preview-destination.json` unless the owner changes it.

Shared SDKs, user-wide caches, installed applications and the Codex application's own project metadata are separate from the checkout. Coordinate any shared-tool move with other active projects. Compatibility links keep older references usable while file contents live at the new location.
