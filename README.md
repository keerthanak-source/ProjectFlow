<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>
* Node.js and, for persistence, a Supabase project or the Supabase CLI with Docker.


1. Install dependencies:
   `npm install`
2. Create `.env.local` from `.env.example` and set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
3. Run `supabase/schema.sql` in the Supabase SQL Editor (or apply it with the Supabase CLI).
4. Set `GEMINI_API_KEY` if AI project analysis is needed.
5. Run the app:
   `npm run dev`

The server keeps the existing API response shapes under `/api`, and the service-role key is used only by the Express server. Never put `SUPABASE_SERVICE_ROLE_KEY` in frontend code or expose it through Vite.

Projects, tasks, and expenses now persist through Supabase when the Supabase environment variables are present. Budgets, team members, notifications, issues, and analytics still use the demo in-memory data until their routes are migrated.
