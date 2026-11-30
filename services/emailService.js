
const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY);

const sendOtpEmail = async (email, otp) => {
  try {
    const { data, error } = await resend.emails.send({
      from: 'Music App <onboarding@resend.dev>',
      to: [email],
      subject: 'Your Music App Verification Code',
      html: `
        <div style="font-family: Arial, sans-serif;">
          <h2>Music App Verification</h2>
          <p>Your verification code is:</p>
          <h1>${otp}</h1>
          <p>This code expires in 5 minutes.</p>
          <p>If you did not request this code, ignore this email.</p>
        </div>
      `
    });

    if (error) {
      console.error('Email sending failed:', error);
      throw new Error('Unable to send verification email');
    }

    console.log('OTP email sent successfully:', data.id);
    return true;

  } catch (error) {
    console.error('Email service error:', error.message);
    throw error;
  }
};

module.exports = sendOtpEmail;
