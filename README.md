# Vitruvi Compliance Checker

Web app for uploading a floor plan image and receiving an AI-assisted building code compliance report. The UI is a Next.js App Router client; analysis runs through a single API route that calls the Google Gemini API with structured JSON output.

## Prerequisites

Node.js and npm. Copy environment variable names into a local `.env` (see table below). Do not commit secrets.

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run start` | Run the production server (after `npm run build`) |
| `npm run lint` | Run ESLint |

After `npm run dev`, open [http://localhost:3000](http://localhost:3000).

## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GEMINI_API_KEY` | Yes | Google Gemini API key for `generativelanguage.googleapis.com` |
| `GEMINI_COMPLIANCE_MODEL` | No | Model id for this route (first candidate if set) |
| `GEMINI_MODEL` | No | Fallback model id |
| `GEMINI_IMAGE_MODEL` | No | Last-resort model id (often used for image generation elsewhere) |
| `GEMINI_MAX_OUTPUT_TOKENS` | No | Output token cap; defaults and bounds are applied in code |

## Project layout

Application code lives under `src/app` (pages and `api/compliance`) and `src/components`. Styling uses Tailwind CSS v4 with tokens in `src/app/globals.css`.

## Deployment

You can deploy like any Next.js app (for example [Vercel](https://vercel.com) or a Node host running `npm run build` and `npm run start`). Configure the same environment variables in the host’s dashboard.

## Further reading

[Next.js documentation](https://nextjs.org/docs) covers App Router, API routes, and deployment.
