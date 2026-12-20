# My Cursor Studio

Next.js application for creating a Windows cursor set from a character reference image.

## Local development

1. Use Node.js 20.9 or newer.
2. Run `npm install`.
3. Set `OPENAI_API_KEY` in `.env.local` (server-side only).
4. Run `npm run dev` and open `http://localhost:3000`.

## Deploying to Vercel

Import this repository as a Next.js project and add `OPENAI_API_KEY` in Project Settings → Environment Variables. The key must never be placed in browser code or committed to Git. Image generation uses the OpenAI Image API and may incur API charges. Add rate limiting and usage controls before opening the site publicly.

## Notes

The app creates 17 cursor-role images and exports CUR/ANI files and a ZIP. ANI motion currently uses gentle full-artwork transforms; it does not independently animate character limbs. Review exports in Windows before broad release.
