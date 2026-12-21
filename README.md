This is my portfolio.

## Guide signup email

The homepage guide signup sends the PDF in `public/guides` as an email attachment using Resend. Configure these server-side environment variables in development and deployment:

- `RESEND_API_KEY`: API key for the Resend account.
- `GUIDE_SENDER_EMAIL`: sender address verified with Resend.

The signup returns an error until both values are configured.