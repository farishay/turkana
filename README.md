# turkana

## Deploying to Vercel

This project uses TanStack Start with SSR output in `dist/server` and client assets in `dist/client`.

### Required Vercel settings

1. Framework preset: `Other`
2. Build command: `npm run vercel-build`
3. Install command: `npm install`
4. Output directory: leave empty

### Required environment variables

Set these in Vercel Project Settings -> Environment Variables:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (only if server-side admin paths are used)

Routing and SSR wiring are configured in `vercel.json` and `api/ssr.ts`.
