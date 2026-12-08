const nodemailer = require('nodemailer');
const env = require('../config/env');

let transporter = null;

function getTransport() {
  if (transporter) return transporter;
  if (env.smtp.enabled) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: { user: env.smtp.user, pass: env.smtp.pass },
    });
  } else {
    // Development fallback: render messages to the console instead of sending.
    transporter = nodemailer.createTransport({ jsonTransport: true });
  }
  return transporter;
}

const layout = (title, body) => `
  <div style="font-family:Inter,Arial,sans-serif;background:#0b0b14;padding:32px">
    <div style="max-width:520px;margin:0 auto;background:#141424;border:1px solid #26263d;border-radius:16px;padding:32px;color:#e6e6f0">
      <div style="font-weight:700;font-size:20px;letter-spacing:1px;color:#a8ff3e">MEODA-17</div>
      <h1 style="font-size:22px;margin:18px 0 12px">${title}</h1>
      ${body}
      <p style="margin-top:28px;font-size:12px;color:#8b8ba7">This is an automated message from MEODA-17.</p>
    </div>
  </div>`;

async function send({ to, subject, html, text }) {
  const info = await getTransport().sendMail({
    from: env.smtp.from,
    to,
    subject,
    html,
    text: text || subject,
  });
  if (!env.smtp.enabled) {
    console.log(`\n[mail:dev] To: ${to} | Subject: ${subject}`);
    if (html) console.log(html.replace(/\s+/g, ' ').slice(0, 400), '\n');
  }
  return info;
}

const sendVerificationEmail = async (user, token) => {
  const link = `${env.clientOrigins[0]}/verify-email?token=${token}`;
  return send({
    to: user.email,
    subject: 'Verify your MEODA-17 account',
    html: layout(
      'Verify your email',
      `<p>Hi <strong>${user.username}</strong>,</p>
       <p>Use the code below or click the button to verify your MEODA-17 account.</p>
       <p style="font-size:26px;letter-spacing:6px;background:#0b0b14;padding:14px;border-radius:10px;text-align:center">${token}</p>
       <p style="margin:22px 0"><a href="${link}" style="background:#6e4dff;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none">Verify email</a></p>
       <p style="font-size:13px;color:#8b8ba7">If you didn't create this account, you can ignore this email.</p>`
    ),
    text: `Verify your MEODA-17 account with this code: ${token}`,
  });
};

const sendPasswordResetEmail = async (user, token) => {
  const link = `${env.clientOrigins[0]}/reset-password?token=${token}`;
  return send({
    to: user.email,
    subject: 'Reset your MEODA-17 password',
    html: layout(
      'Reset your password',
      `<p>Hi <strong>${user.username}</strong>,</p>
       <p>We received a request to reset your password. This link expires in 30 minutes.</p>
       <p style="margin:22px 0"><a href="${link}" style="background:#6e4dff;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none">Reset password</a></p>
       <p style="font-size:13px;color:#8b8ba7">If you didn't request this, ignore this email — your password stays the same.</p>`
    ),
    text: `Reset your MEODA-17 password: ${link}`,
  });
};

const sendWelcomeEmail = async (user) =>
  send({
    to: user.email,
    subject: 'Welcome to MEODA-17',
    html: layout(
      'Welcome to the arena',
      `<p>Hi <strong>${user.username}</strong>,</p>
       <p>Your MEODA-17 account is ready. Jump into a game, climb the leaderboards and challenge your friends.</p>
       <p style="margin:22px 0"><a href="${env.clientOrigins[0]}/games" style="background:#6f4dff;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none">Play now</a></p>`
    ),
    text: 'Welcome to MEODA-17!',
  });

const sendAnnouncementEmail = async (emails, subject, message) =>
  send({
    to: emails.join(','),
    subject,
    html: layout(subject, `<p>${message}</p>`),
    text: message,
  });

module.exports = {
  send,
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendWelcomeEmail,
  sendAnnouncementEmail,
};
