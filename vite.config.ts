// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, cloudflare (build-only),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... } }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
// @cloudflare/vite-plugin builds from this — wrangler.jsonc main alone is insufficient.
export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
  },
  // NOTE: do not set Vite `build` here.
  // This project uses @lovable.dev/vite-tanstack-config which wraps Vite,
  // and its config typing/build pipeline can be sensitive when passing
  // through extra CLI args like `--mode production`.
  //
  // The real fix is in package scripts (see below) to avoid breaking
  // mode parsing by passing `--mode` as an extra argument to the build script.
});
