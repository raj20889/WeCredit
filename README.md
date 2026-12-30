# UdhaarSaathi

UdhaarSaathi is a React + Vite MVP for shop credit tracking and AI-assisted credit recommendations. Customer and transaction records are stored in the browser's local storage; this is a demo, not a production lending system.

## Run locally

```sh
npm install
npm run dev
```

The Gemini endpoint is a Vercel serverless function in `api/credit-advisor.js`. The Vite development server does not run that function, so AI requests work after deploying to Vercel or when running the project with the Vercel CLI.

## Deploy to Vercel

1. Push the project to a Git provider and import it into Vercel.
2. Keep the framework preset as Vite and the build command as `npm run build`.
3. Add `GEMINI_API_KEY` as a server-side environment variable in the Vercel project settings. Never add it to a `VITE_` variable or commit it to source.
4. Optionally set `GEMINI_MODEL` to a Gemini model enabled for your API key. The default is `gemini-helium`.
5. Deploy and test `/api/credit-advisor` from the AI Credit Advisor page.

The advisor sends the selected customer's financial summary and up to 20 recent transactions to Gemini. It excludes the selected customer's name, phone number, and address. The recommendation is decision support only; the shopkeeper must review it. Configure provider quotas and deployment-level rate limits before sharing publicly.

## MVP limitations

- Browser local storage is not encrypted or shared across devices. Do not enter real customer information in the demo.
- Seeded records and the monthly report chart are sample data.
- This prototype has no authentication, shared database, or production credit-decision controls.
