# Setup guide

## 1. Supabase database
1. Create a project in the Supabase dashboard and save the database password.
2. Open Connect. Copy the transaction pooler string (port 6543) and add `?pgbouncer=true`. This is `DATABASE_URL`.
3. Copy the string ending in port 5432. This is `DIRECT_URL`.
4. Optional but recommended: enable Row Level Security on every table (no policies) so the Supabase REST API cannot expose them. The app reaches the database through Prisma and checks permissions in code.

## 2. Gemini
1. Create an API key in Google AI Studio.
2. Set `LLM_API_KEY`, keep `LLM_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai/` and set `LLM_MODEL` to a current model id.
3. Voice uses `gemini-transcribe-1` automatically when the base URL is Gemini. Override with `STT_MODEL` if needed.

## 3. Run locally
```
npm install
cp .env.example .env.local   # then fill in the values
npm run db:push
npm run db:seed
npx tsx prisma/seed-festivals.ts
npx tsx prisma/seed-destinations.ts
npm run dev
```

## 4. Before merging to main
- Run `git rm --cached .env.local` so the committed env file is no longer tracked.
- Set the same environment variables in your hosting provider.
