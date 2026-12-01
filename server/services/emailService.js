import { BrevoClient } from '@getbrevo/brevo';

let brevoClient = null;
let cachedApiKey = null;

/**
 * Lazy initialize the Brevo transactional client
 */
const getBrevoClient = () => {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    brevoClient = null;
    cachedApiKey = null;
    return null;
  }

  if (!brevoClient || cachedApiKey !== apiKey) {
    try {
      brevoClient = new BrevoClient({ apiKey });
      cachedApiKey = apiKey;
    } catch (err) {
      console.error('[BREVO INIT ERROR]', err.message);
      return null;
    }
  }
  return brevoClient;
};

/**
 * Base transactional email sender using Brevo API with mock fallback
 */
export const sendEmail = async ({ to, subject, html, text }) => {
  const apiKey = process.env.BREVO_API_KEY;
  const isMockExplicit = process.env.BREVO_MOCK === 'true';
  const isTest = process.env.NODE_ENV === 'test';

  const senderEmail =
    process.env.EMAIL_FROM ||
    process.env.BREVO_SENDER_EMAIL ||
    'support@resumind.ai';
  const senderName =
    process.env.EMAIL_FROM_NAME ||
    process.env.BREVO_SENDER_NAME ||
    'RESUMIND AI';

  // Explicit mock mode, or missing API key in test mode
  if (isMockExplicit || (!apiKey && isTest)) {
    console.log(`[EMAIL MOCK] To: ${to} | Subject: "${subject}" | (Mock mode active)`);
    return {
      success: true,
      messageId: `mock-msg-${Date.now()}-${Math.random().toString(36).substring(7)}`,
      mock: true
    };
  }

  // If in non-test mode and API key is missing, report error safely
  if (!apiKey) {
    console.error(`[EMAIL ERROR] Brevo API key is not configured. Cannot dispatch email to ${to}.`);
    return {
      success: false,
      error: 'Brevo API key is not configured',
      mock: false
    };
  }

  try {
    const client = getBrevoClient();
    if (!client) {
      console.error('[EMAIL ERROR] Failed to initialize Brevo client.');
      return {
        success: false,
        error: 'Failed to initialize Brevo client with provided credentials',
        mock: false
      };
    }

    const payload = {
      sender: {
        name: senderName,
        email: senderEmail
      },
      to: [
        {
          email: to
        }
      ],
      subject,
      htmlContent: html
    };

    if (text) {
      payload.textContent = text;
    }

    const result = await client.transactionalEmails.sendTransacEmail(payload);
    console.log(`[EMAIL SUCCESS] Sent "${subject}" to ${to} (MessageId: ${result?.messageId || 'ok'})`);
    return {
      success: true,
      messageId: result?.messageId || 'sent',
      mock: false,
      data: result
    };
  } catch (error) {
    console.error(`[EMAIL ERROR] Failed to send email to ${to}:`, error?.message || error);
    return {
      success: false,
      error: error?.message || 'Failed to dispatch email via Brevo',
      mock: false
    };
  }
};

/**
 * Modern HTML wrapper for RESUMIND AI transactional emails
 */
const renderEmailTemplate = ({ title, preheader, content, footerNote }) => {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      background-color: #0b0f19;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #e2e8f0;
      -webkit-font-smoothing: antialiased;
    }
    .wrapper {
      width: 100%;
      background-color: #0b0f19;
      padding: 40px 16px;
      box-sizing: border-box;
    }
    .container {
      max-width: 540px;
      margin: 0 auto;
      background: linear-gradient(180deg, #131b2e 0%, #0f172a 100%);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
    }
    .header {
      padding: 32px 32px 24px;
      text-align: center;
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
    }
    .logo-badge {
      display: inline-block;
      padding: 6px 14px;
      border-radius: 9999px;
      background: rgba(99, 102, 241, 0.15);
      border: 1px solid rgba(99, 102, 241, 0.3);
      color: #818cf8;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      margin-bottom: 12px;
    }
    .brand-title {
      margin: 0;
      font-size: 24px;
      font-weight: 800;
      color: #ffffff;
      letter-spacing: -0.5px;
    }
    .body-content {
      padding: 32px;
    }
    .otp-card {
      margin: 28px 0;
      padding: 24px;
      background: rgba(99, 102, 241, 0.08);
      border: 1px dashed rgba(99, 102, 241, 0.35);
      border-radius: 14px;
      text-align: center;
    }
    .otp-code {
      font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
      font-size: 38px;
      font-weight: 800;
      letter-spacing: 10px;
      color: #a5b4fc;
      margin: 0;
      text-shadow: 0 0 20px rgba(99, 102, 241, 0.4);
    }
    .badge-timer {
      display: inline-block;
      margin-top: 10px;
      font-size: 12px;
      font-weight: 600;
      color: #94a3b8;
    }
    .footer {
      padding: 24px 32px;
      background: rgba(0, 0, 0, 0.2);
      border-top: 1px solid rgba(255, 255, 255, 0.06);
      text-align: center;
      font-size: 12px;
      color: #64748b;
      line-height: 1.6;
    }
  </style>
</head>
<body>
  <div style="display:none;font-size:1px;color:#333;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;">
    ${preheader}
  </div>
  <div class="wrapper">
    <div class="container">
      <div class="header">
        <div class="logo-badge">RESUMIND AI</div>
        <h1 class="brand-title">${title}</h1>
      </div>
      <div class="body-content">
        ${content}
      </div>
      <div class="footer">
        ${footerNote || 'This is an automated notification from RESUMIND AI. Please do not reply directly to this email.'}
        <br><br>
        © ${new Date().getFullYear()} RESUMIND AI · Advanced AI Career Intelligence & Optimization
      </div>
    </div>
  </div>
</body>
</html>
  `;
};

/**
 * Send registration verification OTP email
 */
export const sendRegistrationOtpEmail = async (email, otp, fullName = '') => {
  const greeting = fullName ? `Hello <strong>${fullName}</strong>,` : 'Hello,';
  const html = renderEmailTemplate({
    title: 'Verify Your Email',
    preheader: `Your RESUMIND AI verification code is ${otp}. Valid for 10 minutes.`,
    content: `
      <p style="font-size: 15px; line-height: 1.6; color: #cbd5e1; margin-top: 0;">
        ${greeting}
      </p>
      <p style="font-size: 15px; line-height: 1.6; color: #cbd5e1;">
        Welcome to <strong>RESUMIND AI</strong>. To complete your account registration and unlock full AI career intelligence tools, please enter the 6-digit verification code below:
      </p>
      <div class="otp-card">
        <div class="otp-code">${otp}</div>
        <div class="badge-timer">⏱ Expires in 10 minutes (maximum 5 attempts)</div>
      </div>
      <p style="font-size: 13px; line-height: 1.6; color: #94a3b8; margin-bottom: 0;">
        If you didn't attempt to create an account on RESUMIND AI, you can safely disregard this message. No account will be created without this verification code.
      </p>
    `,
    footerNote: 'Need help? Contact support@resumind.ai'
  });

  return sendEmail({
    to: email,
    subject: `RESUMIND AI — Your Verification Code: ${otp}`,
    html,
    text: `Your RESUMIND AI registration verification code is: ${otp}. It expires in 10 minutes.`
  });
};

/**
 * Send password reset OTP email
 */
export const sendPasswordResetOtpEmail = async (email, otp, fullName = '') => {
  const greeting = fullName ? `Hello <strong>${fullName}</strong>,` : 'Hello,';
  const html = renderEmailTemplate({
    title: 'Reset Your Password',
    preheader: `Your RESUMIND AI password reset code is ${otp}. Valid for 10 minutes.`,
    content: `
      <p style="font-size: 15px; line-height: 1.6; color: #cbd5e1; margin-top: 0;">
        ${greeting}
      </p>
      <p style="font-size: 15px; line-height: 1.6; color: #cbd5e1;">
        We received a request to reset the password for your <strong>RESUMIND AI</strong> account. Use the one-time code below to proceed with setting a new password:
      </p>
      <div class="otp-card">
        <div class="otp-code">${otp}</div>
        <div class="badge-timer">⏱ Expires in 10 minutes (maximum 5 attempts)</div>
      </div>
      <p style="font-size: 13px; line-height: 1.6; color: #f43f5e; margin-bottom: 8px; font-weight: 600;">
        Security Notice:
      </p>
      <p style="font-size: 13px; line-height: 1.6; color: #94a3b8; margin-top: 0; margin-bottom: 0;">
        Never share this code with anyone. RESUMIND AI representatives will never ask for your verification code. If you did not initiate this password reset, please secure your email account immediately.
      </p>
    `,
    footerNote: 'If you did not request this, please ignore this email or reach out to support@resumind.ai.'
  });

  return sendEmail({
    to: email,
    subject: `RESUMIND AI — Password Reset Code: ${otp}`,
    html,
    text: `Your RESUMIND AI password reset code is: ${otp}. It expires in 10 minutes.`
  });
};

/**
 * Send password reset confirmation email
 */
export const sendPasswordResetSuccessEmail = async (email, fullName = '') => {
  const greeting = fullName ? `Hello <strong>${fullName}</strong>,` : 'Hello,';
  const html = renderEmailTemplate({
    title: 'Password Reset Successful',
    preheader: 'Your RESUMIND AI account password was successfully updated.',
    content: `
      <p style="font-size: 15px; line-height: 1.6; color: #cbd5e1; margin-top: 0;">
        ${greeting}
      </p>
      <p style="font-size: 15px; line-height: 1.6; color: #cbd5e1;">
        This email confirms that the password for your <strong>RESUMIND AI</strong> account has been successfully changed.
      </p>
      <div style="margin: 24px 0; padding: 18px 20px; background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.3); border-radius: 12px; color: #34d399; font-size: 14px; font-weight: 600;">
        ✓ All active sessions have been terminated for security. You can now log in using your new password.
      </div>
      <p style="font-size: 13px; line-height: 1.6; color: #94a3b8; margin-bottom: 0;">
        If you did not make this change, please contact our support team immediately at <strong>support@resumind.ai</strong> to secure your account.
      </p>
    `,
    footerNote: 'Security alert: Password changed successfully.'
  });

  return sendEmail({
    to: email,
    subject: 'RESUMIND AI — Password Changed Successfully',
    html,
    text: 'Your RESUMIND AI password has been successfully reset. If you did not make this change, contact support@resumind.ai immediately.'
  });
};

/**
 * Send Administrator MFA verification OTP email
 */
export const sendAdminMfaOtpEmail = async (email, otp, fullName = '') => {
  const greeting = fullName ? `Hello <strong>${fullName}</strong>,` : 'Hello Administrator,';
  const html = renderEmailTemplate({
    title: 'Admin MFA Verification',
    preheader: `Your RESUMIND AI Admin Control Center MFA code is ${otp}. Valid for 5 minutes.`,
    content: `
      <p style="font-size: 15px; line-height: 1.6; color: #cbd5e1; margin-top: 0;">
        ${greeting}
      </p>
      <p style="font-size: 15px; line-height: 1.6; color: #cbd5e1;">
        A sign-in attempt to the <strong>RESUMIND AI Admin Control Center</strong> requires multi-factor verification. Enter the 6-digit code below:
      </p>
      <div class="otp-card">
        <div class="otp-code">${otp}</div>
        <div class="badge-timer">⏱ Expires in 5 minutes (maximum 5 attempts)</div>
      </div>
      <p style="font-size: 13px; line-height: 1.6; color: #f43f5e; margin-bottom: 0;">
        If you did not initiate this administrator sign-in, alert your Super Admin immediately and rotate your credentials.
      </p>
    `,
    footerNote: 'RESUMIND AI Security & Governance'
  });

  return sendEmail({
    to: email,
    subject: `RESUMIND AI Admin — MFA Verification Code: ${otp}`,
    html,
    text: `Your RESUMIND AI Admin MFA verification code is: ${otp}. It expires in 5 minutes.`
  });
};

export default {
  sendEmail,
  sendRegistrationOtpEmail,
  sendPasswordResetOtpEmail,
  sendPasswordResetSuccessEmail,
  sendAdminMfaOtpEmail
};
