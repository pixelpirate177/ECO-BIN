/**
 * Mock Email Service for demonstration purposes.
 * In a production environment, this would use nodemailer or a service like SendGrid/Mailgun.
 */
export const sendResetPasswordEmail = async (email, token) => {
  const resetUrl = `http://localhost:5173/reset-password/${token}`;
  
  console.log('--------------------------------------------------');
  console.log(`EMULATING EMAIL SEND TO: ${email}`);
  console.log(`SUBJECT: EcoBin Password Reset Request`);
  console.log(`BODY: You requested a password reset. Please click the link below:`);
  console.log(`${resetUrl}`);
  console.log('--------------------------------------------------');
  
  // Simulate network delay
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(true);
    }, 1000);
  });
};
