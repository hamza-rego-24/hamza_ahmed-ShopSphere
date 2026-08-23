import transporter from './mailer.js';

/**
 * Sends a welcome email to the newly registered user.
 * This is fire-and-forget (non-blocking) — does not throw or halt sign-up flow.
 */
export async function sendWelcomeEmail(userEmail, userName) {
  const appName = 'Luggie';
  const mailOptions = {
    from: `"${appName} Team" <${process.env.SMTP_USER}>`,
    to: userEmail,
    subject: `Welcome to ${appName}, ${userName}! 🎉`,
    html: `
      <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif; color: #333;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 20px; text-align: center; border-radius: 8px 8px 0 0;">
          <h1 style="color: #fff; margin: 0; font-size: 28px;">Welcome to ${appName}! 🎉</h1>
        </div>
        <div style="background: #fff; padding: 40px 30px; border: 1px solid #e0e0e0; border-top: none; border-radius: 0 0 8px 8px;">
          <p style="font-size: 16px; line-height: 1.6;">Hi <strong>${userName}</strong>,</p>
          <p style="font-size: 16px; line-height: 1.6;">
            Thank you for creating an account with <strong>${appName}</strong>! We're thrilled to have you on board.
          </p>
          <p style="font-size: 16px; line-height: 1.6;">
            You can now browse our collection, add items to your cart, and place orders with ease.
          </p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/products" 
               style="background: #667eea; color: #fff; padding: 14px 36px; text-decoration: none; border-radius: 6px; font-size: 16px; font-weight: bold; display: inline-block;">
              Start Shopping
            </a>
          </div>
          <p style="font-size: 16px; line-height: 1.6;">
            If you have any questions, feel free to reply to this email. We're here to help!
          </p>
          <p style="font-size: 16px; line-height: 1.6; margin-bottom: 0;">
            Happy shopping,<br/>
            <strong>The ${appName} Team</strong>
          </p>
        </div>
        <div style="text-align: center; padding: 20px; font-size: 12px; color: #999;">
          <p>© ${new Date().getFullYear()} ${appName}. All rights reserved.</p>
        </div>
      </div>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`[Mailer] Welcome email sent to ${userEmail}: ${info.messageId}`);
  } catch (error) {
    // Log the error but never block sign-up flow
    console.error(`[Mailer] Failed to send welcome email to ${userEmail}:`, error.message);
  }
}

