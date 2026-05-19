const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendEmail = async ({ to, subject, html }) => {
  const mailOptions = {
    from: `"Ethiopia Real Estate" <${process.env.EMAIL_FROM}>`,
    to,
    subject,
    html,
  };
  let attempts = 0;
  while (attempts < 3) {
    try {
      await transporter.sendMail(mailOptions);
      return;
    } catch (err) {
      attempts++;
      if (attempts === 3) throw err;
      await new Promise(r => setTimeout(r, 2000 * attempts));
    }
  }
};

// ─── Email Templates ──────────────────────────────────────

const emailVerificationTemplate = (name, verifyUrl) => `
<div style="font-family:Inter,sans-serif;max-width:600px;margin:0 auto;background:#0A1128;color:#fff;padding:32px;border-radius:12px;">
  <h1 style="color:#B8860B;font-family:Georgia,serif;">Ethiopia Real Estate</h1>
  <h2>Verify Your Email</h2>
  <p>Hi ${name},</p>
  <p>Click the button below to verify your email address:</p>
  <a href="${verifyUrl}" style="display:inline-block;background:#B8860B;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;margin:16px 0;">Verify Email</a>
  <p style="color:#aaa;font-size:12px;">This link expires in 24 hours. If you didn't register, ignore this email.</p>
</div>`;

const passwordResetTemplate = (name, otp) => `
<div style="font-family:Inter,sans-serif;max-width:600px;margin:0 auto;background:#0A1128;color:#fff;padding:32px;border-radius:12px;">
  <h1 style="color:#B8860B;font-family:Georgia,serif;">Ethiopia Real Estate</h1>
  <h2>Password Reset OTP</h2>
  <p>Hi ${name},</p>
  <p>Your password reset OTP is:</p>
  <div style="background:#1a2744;padding:16px;border-radius:8px;text-align:center;font-size:32px;font-weight:bold;letter-spacing:8px;color:#B8860B;">${otp}</div>
  <p style="color:#aaa;font-size:12px;">This OTP expires in 15 minutes. If you didn't request this, ignore this email.</p>
</div>`;

const inquiryNotificationTemplate = (agentName, propertyTitle, seekerName, message, viewingRequested, viewingDate) => `
<div style="font-family:Inter,sans-serif;max-width:600px;margin:0 auto;background:#0A1128;color:#fff;padding:32px;border-radius:12px;">
  <h1 style="color:#B8860B;font-family:Georgia,serif;">New Inquiry</h1>
  <p>Hi ${agentName},</p>
  <p>You have a new inquiry on <strong>${propertyTitle}</strong> from <strong>${seekerName}</strong>:</p>
  <div style="background:#1a2744;padding:16px;border-radius:8px;margin:16px 0;">${message}</div>
  ${viewingRequested ? `<p>📅 <strong>Viewing requested</strong> for: ${viewingDate ? new Date(viewingDate).toLocaleDateString() : 'Date TBD'}</p>` : ''}
  <p>Log in to your dashboard to respond.</p>
</div>`;

const listingStatusTemplate = (agentName, propertyTitle, status, reason) => `
<div style="font-family:Inter,sans-serif;max-width:600px;margin:0 auto;background:#0A1128;color:#fff;padding:32px;border-radius:12px;">
  <h1 style="color:#B8860B;font-family:Georgia,serif;">Listing Update</h1>
  <p>Hi ${agentName},</p>
  <p>Your listing <strong>${propertyTitle}</strong> has been <strong style="color:${status === 'verified' ? '#10B981' : '#ef4444'}">${status}</strong>.</p>
  ${reason ? `<p>Reason: ${reason}</p>` : ''}
  <p>Log in to your dashboard for details.</p>
</div>`;

const paymentReceiptTemplate = (agentName, plan, amount, expiresAt) => `
<div style="font-family:Inter,sans-serif;max-width:600px;margin:0 auto;background:#0A1128;color:#fff;padding:32px;border-radius:12px;">
  <h1 style="color:#B8860B;font-family:Georgia,serif;">Payment Receipt</h1>
  <p>Hi ${agentName},</p>
  <p>Your <strong>${plan}</strong> featured listing subscription is now active.</p>
  <table style="width:100%;border-collapse:collapse;margin:16px 0;">
    <tr><td style="padding:8px;color:#aaa;">Plan</td><td style="padding:8px;">${plan}</td></tr>
    <tr><td style="padding:8px;color:#aaa;">Amount Paid</td><td style="padding:8px;">${amount.toLocaleString()} ETB</td></tr>
    <tr><td style="padding:8px;color:#aaa;">Expires</td><td style="padding:8px;">${new Date(expiresAt).toLocaleDateString()}</td></tr>
  </table>
  <p style="color:#aaa;font-size:12px;">Thank you for choosing Ethiopia Real Estate.</p>
</div>`;

const savedSearchAlertTemplate = (userName, searchName, properties, unsubscribeUrl) => `
<div style="font-family:Inter,sans-serif;max-width:600px;margin:0 auto;background:#0A1128;color:#fff;padding:32px;border-radius:12px;">
  <h1 style="color:#B8860B;font-family:Georgia,serif;">New Properties Match Your Search</h1>
  <p>Hi ${userName},</p>
  <p>${properties.length} new propert${properties.length === 1 ? 'y matches' : 'ies match'} your saved search "<strong>${searchName}</strong>":</p>
  ${properties.map(p => `
    <div style="background:#1a2744;padding:16px;border-radius:8px;margin:12px 0;">
      <h3 style="color:#B8860B;margin:0 0 8px;">${p.title}</h3>
      <p style="margin:4px 0;">📍 ${p.location.city}, ${p.location.region}</p>
      <p style="margin:4px 0;">💰 ${p.price.toLocaleString()} ETB</p>
      <p style="margin:4px 0;">🏠 ${p.propertyType} · ${p.status.replace('_', ' ')}</p>
    </div>
  `).join('')}
  <p style="color:#aaa;font-size:12px;margin-top:24px;"><a href="${unsubscribeUrl}" style="color:#aaa;">Unsubscribe from this alert</a></p>
</div>`;

const featuredExpiryTemplate = (agentName, expiresAt) => `
<div style="font-family:Inter,sans-serif;max-width:600px;margin:0 auto;background:#0A1128;color:#fff;padding:32px;border-radius:12px;">
  <h1 style="color:#B8860B;font-family:Georgia,serif;">Featured Plan Expiring Soon</h1>
  <p>Hi ${agentName},</p>
  <p>Your featured listing plan expires on <strong>${new Date(expiresAt).toLocaleDateString()}</strong>.</p>
  <p>Renew now to keep your listings at the top of search results.</p>
  <a href="${process.env.CLIENT_URL}/pricing" style="display:inline-block;background:#B8860B;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;margin:16px 0;">Renew Plan</a>
</div>`;

module.exports = {
  sendEmail,
  emailVerificationTemplate,
  passwordResetTemplate,
  inquiryNotificationTemplate,
  listingStatusTemplate,
  paymentReceiptTemplate,
  savedSearchAlertTemplate,
  featuredExpiryTemplate,
};
