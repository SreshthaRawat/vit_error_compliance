# Vitruvi Compliance Checker

Web app for uploading a floor plan image and receiving an AI-assisted building code compliance report. The UI is a Next.js App Router client; analysis runs through a single API route that calls the Google Gemini API with structured JSON output.

## Prerequisites

Node.js and npm.

The app now has two run modes:

- Demo mode: works immediately after clone with no API keys required.
- Live Gemini mode: add a local `.env.local` file to enable real image-aware analysis.

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run start` | Run the production server (after `npm run build`) |
| `npm run lint` | Run ESLint |

After `npm run dev`, open [http://localhost:3000](http://localhost:3000).

## Quick start

```bash
npm install
npm run dev
```

If you do nothing else, uploads still work and the app returns a clearly labeled demo compliance report.

To enable live Gemini analysis, copy `.env.example` to `.env.local` and set `GEMINI_API_KEY`.

## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GEMINI_API_KEY` | No for demo mode, yes for live mode | Google Gemini API key for `generativelanguage.googleapis.com` |
| `GEMINI_COMPLIANCE_MODEL` | No | Model id for this route (first candidate if set). Defaults to `gemini-2.5-flash` when omitted. |
| `GEMINI_MODEL` | No | Fallback model id |
| `GEMINI_IMAGE_MODEL` | No | Last-resort model id (often used for image generation elsewhere) |
| `GEMINI_MAX_OUTPUT_TOKENS` | No | Output token cap; defaults and bounds are applied in code |

## Local behavior

- Missing `GEMINI_API_KEY`: the upload flow stays functional and returns a local demo report.
- Present `GEMINI_API_KEY`: the API route attempts live Gemini analysis, using `gemini-2.5-flash` by default unless you override the model.
- Live Gemini failure: the route falls back to demo mode and logs the upstream error on the server so local development is not blocked.

## Project layout

Application code lives under `src/app` (pages and `api/compliance`) and `src/components`. Styling uses Tailwind CSS v4 with tokens in `src/app/globals.css`.

## Deployment

### Deploy to Vercel (free tier) via GitHub

1. Push this repo to GitHub (already wired to `origin`).
2. Go to [vercel.com/new](https://vercel.com/new) and **Import** the GitHub repo.
3. Framework preset auto-detects as **Next.js**. Leave build/output settings at defaults.
4. Under **Environment Variables**, add at minimum:
   - `GEMINI_API_KEY` — your key from [Google AI Studio](https://aistudio.google.com/app/apikey)
   - Optional: `GEMINI_COMPLIANCE_MODEL`, `GEMINI_MODEL`, `GEMINI_IMAGE_MODEL`, `GEMINI_MAX_OUTPUT_TOKENS`
5. Click **Deploy**. Subsequent pushes to the default branch auto-deploy.

#### Free tier constraints to be aware of

| Limit | Value | Notes |
|-------|-------|-------|
| Serverless function max duration | 60 s (set in `vercel.json`) | Gemini calls usually finish in under 10 s, but image-heavy prompts can stall. |
| Request body size | 4.5 MB | Uploaded floor-plan images must be under this. Compress large PNG/JPEG before upload. |
| Function memory | 1024 MB | Sufficient for this route. |
| Node.js runtime | 20+ (pinned in `package.json` `engines`) | The compliance route sets `runtime = "nodejs"` explicitly. |

If uploads fail with a 413, the image exceeds 4.5 MB — re-export at lower resolution.

### Other hosts

Any Node host works: run `npm run build` then `npm run start`. Configure the same env vars in the host's dashboard.

## Further reading

[Next.js documentation](https://nextjs.org/docs) covers App Router, API routes, and deployment.
