/**
 * Email utilities for AniMoShow.
 * 
 * For production, integrate with a service like Resend, SendGrid, or Postmark.
 * For now, we configure Supabase's built-in email templates.
 * 
 * Setup instructions:
 * 1. Go to Supabase Dashboard > Authentication > Email Templates
 * 2. Customize the "Confirm signup" template with AniMoShow branding
 * 3. For transactional emails (weekly digest), set up Resend:
 *    npm install resend
 *    Add RESEND_API_KEY to .env.local
 *
 * Example Resend integration (uncomment when ready):
 *
 * import { Resend } from 'resend';
 * const resend = new Resend(process.env.RESEND_API_KEY);
 *
 * export async function sendWelcomeEmail(email: string, name: string) {
 *   await resend.emails.send({
 *     from: 'AniMoShow <hello@animoshow.com>',
 *     to: email,
 *     subject: 'Welcome to AniMoShow!',
 *     html: getWelcomeEmailHTML(name),
 *   });
 * }
 */

export function getWelcomeEmailHTML(name: string): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background-color:#000000;color:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;padding:40px 20px;">
    <tr>
      <td style="text-align:center;padding-bottom:32px;">
        <div style="display:inline-block;background:#ffffff;border-radius:12px;padding:8px 14px;">
          <span style="color:#000000;font-weight:700;font-size:14px;">AM</span>
        </div>
      </td>
    </tr>
    <tr>
      <td style="padding-bottom:24px;">
        <h1 style="font-size:24px;font-weight:700;margin:0;font-family:'Courier New',monospace;">Welcome, ${name}!</h1>
      </td>
    </tr>
    <tr>
      <td style="color:#888888;font-size:15px;line-height:1.7;padding-bottom:32px;">
        You're in. AniMoShow is your AI-powered companion for discovering movies, TV shows, and anime. Here's what you can do:
      </td>
    </tr>
    <tr>
      <td style="padding-bottom:32px;">
        <table width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td style="color:#ffffff;font-size:14px;font-weight:600;padding:8px 0;">Get AI-powered recommendations</td>
          </tr>
          <tr>
            <td style="color:#666666;font-size:13px;padding:0 0 16px;">Tell our AI what mood you're in and get perfect picks.</td>
          </tr>
          <tr>
            <td style="color:#ffffff;font-size:14px;font-weight:600;padding:8px 0;">Import from Letterboxd & MAL</td>
          </tr>
          <tr>
            <td style="color:#666666;font-size:13px;padding:0 0 16px;">Bring your taste profile from other platforms.</td>
          </tr>
          <tr>
            <td style="color:#ffffff;font-size:14px;font-weight:600;padding:8px 0;">Join the community</td>
          </tr>
          <tr>
            <td style="color:#666666;font-size:13px;">Chat with other fans and share your thoughts.</td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="text-align:center;padding-bottom:40px;">
        <a href="https://animoshow.com" style="display:inline-block;background:#ffffff;color:#000000;padding:14px 32px;border-radius:12px;font-size:14px;font-weight:600;text-decoration:none;">
          Start Exploring
        </a>
      </td>
    </tr>
    <tr>
      <td style="border-top:1px solid #1a1a1a;padding-top:24px;text-align:center;">
        <p style="color:#444444;font-size:11px;margin:0;">AniMoShow — Discover What to Watch</p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function getPasswordResetEmailHTML(): string {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background-color:#000000;color:#ffffff;font-family:-apple-system,BlinkMacSystemFont,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;padding:40px 20px;">
    <tr>
      <td style="text-align:center;padding-bottom:32px;">
        <div style="display:inline-block;background:#ffffff;border-radius:12px;padding:8px 14px;">
          <span style="color:#000000;font-weight:700;font-size:14px;">AM</span>
        </div>
      </td>
    </tr>
    <tr>
      <td style="padding-bottom:16px;">
        <h1 style="font-size:24px;font-weight:700;margin:0;font-family:'Courier New',monospace;">Reset your password</h1>
      </td>
    </tr>
    <tr>
      <td style="color:#888888;font-size:15px;line-height:1.7;padding-bottom:32px;">
        Click the button below to set a new password. This link expires in 1 hour.
      </td>
    </tr>
    <tr>
      <td style="text-align:center;padding-bottom:32px;">
        <a href="{{ .ConfirmationURL }}" style="display:inline-block;background:#ffffff;color:#000000;padding:14px 32px;border-radius:12px;font-size:14px;font-weight:600;text-decoration:none;">
          Reset Password
        </a>
      </td>
    </tr>
    <tr>
      <td style="color:#666666;font-size:13px;">If you didn't request this, you can safely ignore this email.</td>
    </tr>
  </table>
</body>
</html>`;
}
