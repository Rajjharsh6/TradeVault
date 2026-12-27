# TradeVault 2.0 — React landing and authentication

This update adds a React-powered public landing page and dedicated React login, registration, forgot-password, reset-password, and email-confirmation screens. The existing Flask trading journal, dashboard, tables, screenshots, and Supabase data remain in place.

## Required Render environment variables

Keep the existing server-side variables:

- `SUPABASE_URL`
- `SUPABASE_KEY` — server-side Supabase key currently used by Flask
- `SECRET_KEY`
- `SUPABASE_STORAGE_BUCKET` (if using screenshot uploads)

Add:

- `SUPABASE_ANON_KEY` — the project's public anon/publishable key from Supabase API settings. This key is intentionally used by the browser auth client. **Never put a service-role/secret key in this variable.**

The public React auth client reads `SUPABASE_URL` and `SUPABASE_ANON_KEY`; the Flask server continues using its existing `SUPABASE_KEY`.

## Supabase URL configuration

In Supabase Dashboard → Authentication → URL Configuration:

- Site URL: `https://tradevault-782n.onrender.com`
- Add Redirect URL: `https://tradevault-782n.onrender.com/auth/callback`
- Add Redirect URL: `https://tradevault-782n.onrender.com/reset-password`

For local development, also add the matching localhost callback and reset URLs you actually use.

## Password recovery email template

To let a recovery link work when opened in a different browser or device from the one that requested it, update Supabase Dashboard → Authentication → Email Templates → Reset Password. Use the one-time token hash in the link:

```html
<a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&amp;type=recovery">Reset password</a>
```

The app passes `/reset-password` as `RedirectTo`. Keep the exact production URL in Authentication → URL Configuration → Redirect URLs. The reset page verifies `token_hash` with `verifyOtp`; this does not depend on the PKCE verifier stored in the requesting browser. Keep the token hash link single-use and do not log or share it.

The browser client also accepts existing PKCE and implicit-flow recovery links for compatibility. Supabase Auth processes those URL credentials during client initialization; application code must not exchange the same code again.

For reliable production delivery, configure a verified SMTP provider in Supabase Auth → SMTP Settings and check the sender domain/DNS records.

## Authentication flow

1. React uses Supabase Auth JS for sign-in and sign-up.
2. Confirmation emails return to `/auth/callback`; Supabase JS exchanges the PKCE code in the same browser that initiated registration.
3. Password recovery returns to `/reset-password`; Supabase JS verifies the recovery session and updates the password.
4. After successful sign-in, the React client posts the access and refresh tokens to `/auth/session`. Flask verifies the access token with Supabase and creates the existing HTTP-only Flask session used by the dashboard.
5. The service-role key is never exposed to the browser.

## Deployment and verification checklist

After merging and deploying, verify on the live domain:

- Landing page loads at `/`; Login and Get Started navigate to separate pages.
- New registration sends a confirmation email; confirmation returns to the app and allows login.
- Existing users can log in and reach the existing dashboard.
- Forgot-password sends an email; its newest link opens the reset screen; updating the password works; the new password signs in.
- Expired/used links show a useful error and allow requesting a new link.
- Mobile layout, browser refresh, logout, trade CRUD, analytics, and screenshot upload still work.

The repository change does not alter or migrate existing Supabase users, trades, profiles, or storage objects. Live email delivery and redirect behavior must still be tested against the Supabase project and Render environment.
