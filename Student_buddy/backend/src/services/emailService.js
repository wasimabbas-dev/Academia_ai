const nodemailer = require('nodemailer');

function isEmailConfigured() {
    return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS && process.env.SMTP_FROM);
}

function createTransporter() {
    if (!isEmailConfigured()) throw new Error('Email delivery is not configured.');
    const port = Number.parseInt(process.env.SMTP_PORT || '587', 10);
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('SMTP port is invalid.');
    const secure = process.env.SMTP_SECURE === 'true' || port === 465;
    return nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
}

async function sendPasswordResetEmail({ to, resetUrl }) {
    const transporter = createTransporter();
    await transporter.sendMail({
        from: process.env.SMTP_FROM,
        to,
        subject: 'Reset your Academia AI password',
        text: `Use this link to reset your password. It expires in 30 minutes.\n\n${resetUrl}\n\nIf you did not request this, you can ignore this email.`,
        html: `<p>Use the link below to reset your Academia AI password. It expires in 30 minutes.</p><p><a href="${resetUrl}">Reset password</a></p><p>If you did not request this, you can ignore this email.</p>`,
    });
}

module.exports = { isEmailConfigured, sendPasswordResetEmail };
