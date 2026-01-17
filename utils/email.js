// utils/email.js - Email sending utility with Nodemailer
const nodemailer = require('nodemailer');

// Configure transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/**
 * Send 6-digit verification code via email
 */
const sendVerificationEmail = async (email, username,  code) => {
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Welcome to Gemfinds - Verify Your Email',
        html: `
            <!DOCTYPE html>
            <html lang="en">
            <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Welcome and Email Verification</title>
            <style>
                /* Inline styles are used for better email client compatibility */
                body { font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 0; }
                .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
                .header { background-color: #007bff; color: #ffffff; padding: 20px; text-align: center; }
                .header h1 { margin: 0; font-size: 24px; }
                .content { padding: 30px; text-align: center; }
                .content p { font-size: 16px; color: #333333; margin-bottom: 20px; }
                .code-box { background-color: #e9ecef; border: 1px solid #a7d0f8ff; border-radius: 4px; padding: 15px; font-size: 24px; font-weight: bold; letter-spacing: 5px; color: #007bff; margin: 20px auto; max-width: 200px; }
                .footer { background-color: #f8f9fa; padding: 20px; text-align: center; font-size: 12px; color: #6c757d; }
                .footer a { color: #007bff; text-decoration: none; }
            </style>
            </head>
            <body>
            <table class="container" cellpadding="0" cellspacing="0" border="0" width="100%">
                <tr>
                <td class="header">
                    <h1>Welcome to Gemfinds App, ${username}</h1>
                </td>
                </tr>
                <tr>
                <td class="content">
                    <p>Thank you for joining Gemfinds. We're excited to have you on board and help you discover amazing things.</p>
                    <p>To complete your registration and verify your email, please use the following 6-digit code:</p>
                    <div class="code-box">${code}</div>
                    <p>This code expires in 15 minutes. If you didn't request this, please ignore this email.</p>
                </td>
                </tr>
                <tr>
                <td class="footer">
                    <p>&copy; 2025 Gemfinds. All rights reserved.</p>
                    <p><a href="https://www.findsta.com">Visit our website</a> | <a href="https://www.findsta.com/privacy">Privacy Policy</a></p>
                </td>
                </tr>
            </table>
            </body>
            </html>
        `,
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log(`Verification email sent to ${email}`);
        return info;
    } catch (error) {
        console.error('Error sending email:', error);
        throw new Error('Failed to send verification email');
    }
};


const sendForgotPasswordCode = async (email, code) => {
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Reset Your Gemfinds App Password',
        html: `
            <!DOCTYPE html>
            <html lang="en">
            <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Welcome and Email Verification</title>
            <style>
                /* Inline styles are used for better email client compatibility */
                body { font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 0; }
                .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
                .header { background-color: #007bff; color: #ffffff; padding: 20px; text-align: center; }
                .header h1 { margin: 0; font-size: 24px; }
                .content { padding: 30px; text-align: center; }
                .content p { font-size: 16px; color: #333333; margin-bottom: 20px; }
                .code-box { background-color: #e9ecef; border: 1px solid #ced4da; border-radius: 4px; padding: 15px; font-size: 24px; font-weight: bold; letter-spacing: 5px; color: #007bff; margin: 20px auto; max-width: 200px; }
                .footer { background-color: #f8f9fa; padding: 20px; text-align: center; font-size: 12px; color: #6c757d; }
                .footer a { color: #007bff; text-decoration: none; }
            </style>
            </head>
            <body>
            <table class="container" cellpadding="0" cellspacing="0" border="0" width="100%">
                <tr>
                <td class="content">
                    <p>We received a request to reset your password for Gemfinds App.</p>
                    <p>To proceed, please use the following 6-digit code to verify your identity:</p>
                    <div class="code-box">${code}</div>
                    <p>This code expires in 15 minutes. If you didn't request a password reset, please ignore this email or contact our support team.</p>
                </td>
                </tr>
                <tr>
                <td class="footer">
                    <p>&copy; 2025 Gemfinds. All rights reserved.</p>
                    <p><a href="https://www.findsta.com">Visit our website</a> | <a href="https://www.findsta.com/privacy">Privacy Policy</a></p>
                </td>
                </tr>
            </table>
            </body>
            </html>
        `,
    };


    try {
        await transporter.sendMail(mailOptions);
        console.log(`Forgot password email sent to ${email}`);
    } catch (error) {
        console.error('Error sending email:', error);
        throw new Error('Failed to send forgot password email');
    }
};

module.exports = { sendVerificationEmail, sendForgotPasswordCode }

