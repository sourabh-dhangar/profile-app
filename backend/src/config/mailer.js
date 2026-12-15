const nodemailer = require('nodemailer');
const config = require('./env');

let transporter = null;

const isSmtpConfigured = () => {
  return Boolean(config.smtp?.host && config.smtp?.user && config.smtp?.pass);
};

const getTransporter = () => {
  if (!isSmtpConfigured()) return null;
  if (!transporter) {
    try {
      transporter = nodemailer.createTransport({
        host: config.smtp.host,
        port: config.smtp.port,
        secure: config.smtp.secure,
        auth: {
          user: config.smtp.user,
          pass: config.smtp.pass,
        },
        pool: true,
        maxConnections: 5,
        maxMessages: 100,
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 10000,
      });
    } catch (err) {
      console.warn('⚠️  Failed to initialize Nodemailer SMTP transporter:', err.message);
      transporter = null;
    }
  }
  return transporter;
};

/**
 * Parse "Display Name <email@domain.com>" into { name, email }
 */
const parseFromAddress = (fromStr) => {
  const match = String(fromStr || '').match(/^(.*)<([^>]+)>$/);
  if (match) {
    return { name: match[1].trim().replace(/^"|"$/g, ''), email: match[2].trim() };
  }
  return { name: 'ProfileGO', email: String(fromStr || '').trim() };
};

/**
 * Fast HTTP transactional email dispatch (Resend / Brevo) with Nodemailer SMTP fallback
 */
const sendMail = async ({ to, subject, html, text }) => {
  if (config.otpMode === 'dev' && process.env.NODE_ENV === 'test') {
    console.log(`📧 [Dev/Test Mode] Skipped SMTP dispatch to ${to}`);
    return { success: true, mode: 'dev-test' };
  }

  const fromAddress = config.smtp?.from || 'ProfileGO <noreply@myprofile.com>';
  const replyTo = config.smtp?.replyTo || parseFromAddress(fromAddress).email;

  // 1. Prefer Resend HTTP API if configured (sub-second delivery)
  if (config.emailApi?.resendApiKey) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.emailApi.resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [to],
        reply_to: replyTo,
        subject,
        html,
        text,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(`Resend API error: ${data?.message || res.statusText}`);
    }
    console.log(`📧 [Resend] Email dispatched to ${to}. Id: ${data.id}`);
    return { success: true, mode: 'resend', messageId: data.id };
  }

  // 2. Prefer Brevo HTTP API if configured (sub-second delivery)
  if (config.emailApi?.brevoApiKey) {
    const sender = parseFromAddress(fromAddress);
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': config.emailApi.brevoApiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sender: { name: sender.name || 'ProfileGO', email: sender.email },
        to: [{ email: to }],
        replyTo: { email: replyTo },
        subject,
        htmlContent: html,
        textContent: text,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(`Brevo API error: ${data?.message || res.statusText}`);
    }
    console.log(`📧 [Brevo] Email dispatched to ${to}. MessageId: ${data.messageId}`);
    return { success: true, mode: 'brevo', messageId: data.messageId };
  }

  const activeTransporter = getTransporter();

  // 3. Fallback to Nodemailer SMTP if configured
  if (activeTransporter && isSmtpConfigured()) {
    try {
      const info = await activeTransporter.sendMail({
        from: fromAddress,
        replyTo,
        to,
        subject,
        text,
        html,
        headers: {
          'X-Auto-Response-Suppress': 'OOF, AutoReply',
        },
      });
      console.log(`📧 [Nodemailer] Email successfully dispatched to ${to}. MessageId: ${info.messageId}`);
      return { success: true, mode: 'smtp', messageId: info.messageId };
    } catch (sendError) {
      console.warn(`⚠️ [Nodemailer] SMTP send error: ${sendError.message}`);
      if (config.otpMode === 'dev') {
        return { success: true, mode: 'dev-fallback' };
      }
      throw new Error(`Failed to deliver email to ${to}: ${sendError.message}`);
    }
  }

  if (config.otpMode === 'dev') {
    return { success: true, mode: 'dev-noop' };
  }

  throw new Error('Email service is not configured. Set RESEND_API_KEY, BREVO_API_KEY, or SMTP settings.');
};

/**
 * Send 6-Digit Email Registration Verification Code
 */
const sendRegistrationOtp = async (email, otp) => {
  const subject = `${otp} is your ProfileGO verification code`;
  const text = `Welcome to ProfileGO!\n\nYour 6-digit registration verification code is: ${otp}\n\nThis code will expire in 10 minutes. If you did not request this, please ignore this email.`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${subject}</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b0f19; color: #f1f5f9; margin: 0; padding: 24px; }
        .card { max-width: 520px; margin: 0 auto; background: #131b2e; border: 1px solid #1e293b; border-radius: 20px; padding: 36px; box-shadow: 0 20px 40px rgba(0,0,0,0.4); }
        .brand { display: flex; align-items: center; gap: 8px; font-size: 20px; font-weight: 800; color: #10b981; letter-spacing: -0.5px; margin-bottom: 24px; }
        h1 { font-size: 22px; font-weight: 700; color: #ffffff; margin-bottom: 12px; }
        p { font-size: 14px; line-height: 1.6; color: #94a3b8; margin: 0 0 20px 0; }
        .otp-box { background: #0b0f19; border: 2px dashed #10b981; border-radius: 12px; text-align: center; padding: 18px; margin: 24px 0; }
        .otp-code { font-family: 'Courier New', Courier, monospace; font-size: 34px; font-weight: 800; letter-spacing: 8px; color: #10b981; }
        .expiry { font-size: 12px; color: #64748b; margin-top: 6px; }
        .footer { border-top: 1px solid #1e293b; padding-top: 18px; font-size: 11px; color: #64748b; text-align: center; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="brand">✨ ProfileGO — My Website • My Identity</div>
        <h1>Verify your email address</h1>
        <p>Thank you for starting your creator journey. Please use the verification code below to complete your account setup and publish your digital profile:</p>
        
        <div class="otp-box">
          <div class="otp-code">${otp}</div>
          <div class="expiry">Valid for 10 minutes • Do not share this code with anyone</div>
        </div>

        <p>If you did not request this account registration, you can safely ignore this email.</p>
        
        <div class="footer">
          &copy; ${new Date().getFullYear()} ProfileGO. Empowering digital identities & creators worldwide.
        </div>
      </div>
    </body>
    </html>
  `;

  return sendMail({ to: email, subject, text, html, otp });
};

/**
 * Send 6-Digit Password Reset OTP
 */
const sendPasswordResetOtp = async (email, otp) => {
  const subject = `${otp} is your ProfileGO password reset code`;
  const text = `Reset your ProfileGO password\n\nYour 6-digit password reset code is: ${otp}\n\nThis code will expire in 10 minutes. If you did not request a password reset, please secure your account immediately.`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${subject}</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b0f19; color: #f1f5f9; margin: 0; padding: 24px; }
        .card { max-width: 520px; margin: 0 auto; background: #131b2e; border: 1px solid #1e293b; border-radius: 20px; padding: 36px; box-shadow: 0 20px 40px rgba(0,0,0,0.4); }
        .brand { display: flex; align-items: center; gap: 8px; font-size: 20px; font-weight: 800; color: #38bdf8; letter-spacing: -0.5px; margin-bottom: 24px; }
        h1 { font-size: 22px; font-weight: 700; color: #ffffff; margin-bottom: 12px; }
        p { font-size: 14px; line-height: 1.6; color: #94a3b8; margin: 0 0 20px 0; }
        .otp-box { background: #0b0f19; border: 2px dashed #38bdf8; border-radius: 12px; text-align: center; padding: 18px; margin: 24px 0; }
        .otp-code { font-family: 'Courier New', Courier, monospace; font-size: 34px; font-weight: 800; letter-spacing: 8px; color: #38bdf8; }
        .expiry { font-size: 12px; color: #64748b; margin-top: 6px; }
        .alert { background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.2); border-radius: 8px; padding: 12px; font-size: 12px; color: #f87171; margin-bottom: 16px; }
        .footer { border-top: 1px solid #1e293b; padding-top: 18px; font-size: 11px; color: #64748b; text-align: center; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="brand">🔒 ProfileGO Security</div>
        <h1>Password Reset Request</h1>
        <p>We received a request to reset the password for your ProfileGO account. Use the code below to set a new password:</p>
        
        <div class="otp-box">
          <div class="otp-code">${otp}</div>
          <div class="expiry">Valid for 10 minutes • Expires soon</div>
        </div>

        <div class="alert">
          <strong>Security Notice:</strong> If you did not make this request, someone else may be attempting to access your account.
        </div>
        
        <div class="footer">
          &copy; ${new Date().getFullYear()} ProfileGO. Empowering digital identities & creators worldwide.
        </div>
      </div>
    </body>
    </html>
  `;

  return sendMail({ to: email, subject, text, html, otp });
};

/**
 * Send 6-Digit Login OTP
 */
const sendLoginOtp = async (email, otp) => {
  const subject = `${otp} is your ProfileGO login code`;
  const text = `Sign in to ProfileGO\n\nYour 6-digit login code is: ${otp}\n\nThis code will expire in 10 minutes. If you did not request this, please ignore this email.`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${subject}</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b0f19; color: #f1f5f9; margin: 0; padding: 24px; }
        .card { max-width: 520px; margin: 0 auto; background: #131b2e; border: 1px solid #1e293b; border-radius: 20px; padding: 36px; box-shadow: 0 20px 40px rgba(0,0,0,0.4); }
        .brand { display: flex; align-items: center; gap: 8px; font-size: 20px; font-weight: 800; color: #10b981; letter-spacing: -0.5px; margin-bottom: 24px; }
        h1 { font-size: 22px; font-weight: 700; color: #ffffff; margin-bottom: 12px; }
        p { font-size: 14px; line-height: 1.6; color: #94a3b8; margin: 0 0 20px 0; }
        .otp-box { background: #0b0f19; border: 2px dashed #10b981; border-radius: 12px; text-align: center; padding: 18px; margin: 24px 0; }
        .otp-code { font-family: 'Courier New', Courier, monospace; font-size: 34px; font-weight: 800; letter-spacing: 8px; color: #10b981; }
        .expiry { font-size: 12px; color: #64748b; margin-top: 6px; }
        .footer { border-top: 1px solid #1e293b; padding-top: 18px; font-size: 11px; color: #64748b; text-align: center; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="brand">✨ ProfileGO</div>
        <h1>Your Login Code</h1>
        <p>Use the 6-digit one-time code below to sign in to your ProfileGO account:</p>
        
        <div class="otp-box">
          <div class="otp-code">${otp}</div>
          <div class="expiry">Valid for 10 minutes • Expires soon</div>
        </div>
        
        <p style="font-size: 12px; color: #64748b;">
          If you did not request this login code, you can safely ignore this email.
        </p>
        
        <div class="footer">
          &copy; ${new Date().getFullYear()} ProfileGO. Empowering digital identities & creators worldwide.
        </div>
      </div>
    </body>
    </html>
  `;

  return sendMail({ to: email, subject, text, html, otp });
};

module.exports = {
  sendMail,
  sendRegistrationOtp,
  sendPasswordResetOtp,
  sendLoginOtp,
};
