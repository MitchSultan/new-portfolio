This is my portfolio.

## Guide signup email

The homepage guide signup sends the PDF in `public/guides` as an email attachment using Resend. Configure these server-side environment variables in development and deployment:

- `RESEND_API_KEY`: API key for the Resend account.
- `GUIDE_SENDER_EMAIL`: sender address verified with Resend.
- `SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_URL`: Supabase project URL.
- `SUPABASE_SERVICE_ROLE_KEY`: server-only key used to save guide requests. Never expose it with a `NEXT_PUBLIC_` prefix.

The signup returns an error until these values are configured.
Guide requests are stored in Supabase and are visible under **Admin → Guide subscribers**. Apply [`20261221000000_create_guide_subscribers.sql`](./supabase/migrations/20261221000000_create_guide_subscribers.sql) to the Supabase project before enabling signups. The table allows authenticated reads for the admin dashboard; writes use the server-only service role key.