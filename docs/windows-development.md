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
4. Set local paths, regenerate dependency metadata if required, and rerun `scripts/pnpm.ps1 check`. The `pnpmStoreDir` setting uses `pnpm_config_store_dir` for pnpm 11. If a frozen install reports that everything is up to date but retains old paths, temporarily set `$env:pnpm_config_optimistic_repeat_install = 'false'` and repeat the frozen install. Verify the store and virtual-store paths in `node_modules/.modules.yaml` for the checkout and both native caches. Check SDK/JDK discovery and Gradle startup before another native build. Generated CMake outputs can contain old absolute paths and should be regenerated for the new build root.
5. Verify retained APK checksums and signing identity. Continue using the separate APK handoff directory in `.tools/android-preview-destination.json` unless the owner changes it.

Shared SDKs, user-wide caches, installed applications and the Codex application's own project metadata are separate from the checkout. Coordinate any shared-tool move with other active projects. Compatibility links keep older references usable while file contents live at the new location.

After an authorized shared-tool move, keep file-verification manifests and any private path/environment backup outside Git. Update machine-local SDK/cache settings, verify each project's Git worktrees and preserve existing uncommitted changes. Wait for processes using an old runtime to finish before removing its retained original. Windows-managed applications require their own supported installation or move procedure; moving SDKs and caches does not relocate those application binaries.
