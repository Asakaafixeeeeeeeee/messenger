import express from 'express';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { Resend } from 'resend';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5173;

// Initialize Resend if API key is available
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

// Middleware
app.use(express.json());
app.use(express.static(join(__dirname, 'dist')));

/**
 * Email sending endpoint - handles all email communications
 * POST /api/send-email
 */
app.post('/api/send-email', async (req, res) => {
  try {
    if (!resend) {
      return res.status(500).json({
        success: false,
        message: 'Email service is not configured. Add RESEND_API_KEY to environment variables.',
      });
    }

    const { type, email, code, displayName, resetLink, subject, message, recipientName } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Email address is required' });
    }

    let emailData;

    switch (type) {
      case 'verification':
        if (!code) {
          return res.status(400).json({ success: false, message: 'Verification code is required' });
        }

        emailData = {
          from: 'Y3NCHAT <noreply@y3nchat.com>',
          to: email,
          subject: 'Your Y3NCHAT verification code',
          html: `
            <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <h1 style="color: #14b8a6; margin-bottom: 20px;">Y3NCHAT Verification</h1>
              <p>Hi ${displayName || 'there'},</p>
              <p>Welcome to Y3NCHAT! To complete your signup, enter this verification code on the app:</p>
              <div style="background: #f5f5f5; border-radius: 8px; padding: 20px; margin: 20px 0; text-align: center;">
                <p style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #14b8a6; margin: 0;">
                  ${code}
                </p>
              </div>
              <p style="color: #666; font-size: 14px;">
                <strong>This code expires in 10 minutes.</strong><br>
                If you didn't request this code, you can safely ignore this email.
              </p>
              <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
              <p style="color: #999; font-size: 12px; text-align: center;">
                © ${new Date().getFullYear()} Y3NCHAT. All rights reserved.
              </p>
            </div>
          `,
        };
        break;

      case 'password-reset':
        if (!resetLink) {
          return res.status(400).json({ success: false, message: 'Reset link is required' });
        }

        emailData = {
          from: 'Y3NCHAT <noreply@y3nchat.com>',
          to: email,
          subject: 'Y3NCHAT Password Reset',
          html: `
            <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <h1 style="color: #14b8a6; margin-bottom: 20px;">Password Reset Request</h1>
              <p>Hi ${displayName || 'there'},</p>
              <p>We received a request to reset your Y3NCHAT password. Click the link below to create a new password:</p>
              <div style="margin: 30px 0; text-align: center;">
                <a href="${resetLink}" style="background: #14b8a6; color: white; padding: 12px 30px; border-radius: 6px; text-decoration: none; font-weight: bold; display: inline-block;">
                  Reset Password
                </a>
              </div>
              <p style="color: #666; font-size: 14px;">
                <strong>This link expires in 1 hour.</strong><br>
                If you didn't request this, you can safely ignore this email.
              </p>
              <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
              <p style="color: #999; font-size: 12px; text-align: center;">
                © ${new Date().getFullYear()} Y3NCHAT. All rights reserved.
              </p>
            </div>
          `,
        };
        break;

      case 'notification':
        emailData = {
          from: 'Y3NCHAT <noreply@y3nchat.com>',
          to: email,
          subject: subject || 'Y3NCHAT Notification',
          html: `
            <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <h1 style="color: #14b8a6; margin-bottom: 20px;">Y3NCHAT</h1>
              <p>Hi ${recipientName || 'there'},</p>
              <p>${message}</p>
              <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
              <p style="color: #999; font-size: 12px; text-align: center;">
                © ${new Date().getFullYear()} Y3NCHAT. All rights reserved.
              </p>
            </div>
          `,
        };
        break;

      default:
        return res.status(400).json({ success: false, message: 'Invalid email type' });
    }

    // Send email with Resend
    const result = await resend.emails.send(emailData);

    if (result.error) {
      console.error('Resend error:', result.error);
      return res.status(500).json({
        success: false,
        message: 'Failed to send email',
        error: result.error.message,
      });
    }

    res.json({
      success: true,
      message: 'Email sent successfully',
      id: result.data?.id,
    });
  } catch (error) {
    console.error('Email endpoint error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// SPA fallback - serve index.html for all routes
app.get('*', (req, res) => {
  res.sendFile(join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`✓ Messenger app running at http://localhost:${PORT}`);
  if (resend) {
    console.log('✓ Email service (Resend) configured');
  } else {
    console.log('⚠ Email service not configured - set RESEND_API_KEY to enable');
  }
});
