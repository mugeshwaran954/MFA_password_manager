const nodemailer = require('nodemailer');
require('dotenv').config();

// Create transporter
// For development, you can use Gmail or other SMTP services
// For production, use a proper email service like SendGrid, AWS SES, etc.
const createTransporter = async () => {
  // Option 1: Gmail (requires app password)
  if (process.env.EMAIL_SERVICE === 'gmail') {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
      throw new Error('Gmail configuration incomplete. Please set EMAIL_USER and EMAIL_PASSWORD in .env file');
    }
    console.log('📧 Using Gmail service to send emails');
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD // App password, not regular password
      }
    });
  }

  // Option 2: Custom SMTP
  if (process.env.SMTP_HOST) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      }
    });
  }

  // Option 3: Development - Ethereal Email (for testing)
  // This creates a test account automatically
  try {
    const account = await nodemailer.createTestAccount();
    return nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: account.user,
        pass: account.pass
      }
    });
  } catch (error) {
    console.error('Error creating test account:', error);
    throw new Error('Failed to create email test account. Please check your internet connection.');
  }
};

const sendMasterKey = async (toEmail, masterUsername, masterPassword) => {
  try {
    const transporter = await createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER || 'noreply@passwordmanager.com',
      to: toEmail,
      subject: 'Your Master Key Credentials - Password Manager',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Master Key Credentials</h2>
          <p>Your master key has been generated. Please use these credentials for authentication:</p>
          <div style="background-color: #f5f5f5; padding: 20px; border-radius: 5px; margin: 20px 0;">
            <p><strong>Master Username:</strong> <code style="background-color: #fff; padding: 5px 10px; border-radius: 3px;">${masterUsername}</code></p>
            <p><strong>Master Password:</strong> <code style="background-color: #fff; padding: 5px 10px; border-radius: 3px;">${masterPassword}</code></p>
          </div>
          <p style="color: #d32f2f; font-weight: bold;">⚠️ Keep these credentials secure and do not share them with anyone.</p>
          <p style="color: #666; font-size: 12px; margin-top: 30px;">This is an automated message from Password Manager System.</p>
        </div>
      `,
      text: `
        Master Key Credentials
        
        Your master key has been generated. Please use these credentials for authentication:
        
        Master Username: ${masterUsername}
        Master Password: ${masterPassword}
        
        ⚠️ Keep these credentials secure and do not share them with anyone.
        
        This is an automated message from Password Manager System.
      `
    };

    const info = await transporter.sendMail(mailOptions);
    
    // If using Ethereal (test account), log the preview URL and credentials
    if (!process.env.EMAIL_SERVICE && !process.env.SMTP_HOST) {
      const previewUrl = nodemailer.getTestMessageUrl(info);
      console.log('\n========================================');
      console.log('📧 EMAIL SENT (TEST MODE)');
      console.log('========================================');
      console.log('To:', toEmail);
      console.log('Master Username:', masterUsername);
      console.log('Master Password:', masterPassword);
      console.log('\n📬 Preview Email URL:');
      console.log(previewUrl);
      console.log('========================================\n');
    } else {
      console.log('\n========================================');
      console.log('✅ EMAIL SENT VIA GMAIL');
      console.log('========================================');
      console.log('From:', process.env.EMAIL_FROM || process.env.EMAIL_USER);
      console.log('To:', toEmail);
      console.log('Master Username:', masterUsername);
      console.log('Master Password:', masterPassword);
      console.log('========================================\n');
    }
    
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
};

const sendPasswordDetails = async (toEmail, passwordDetails) => {
  try {
    const transporter = await createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER || 'noreply@passwordmanager.com',
      to: toEmail,
      subject: `Password Details - ${passwordDetails.title}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Password Details</h2>
          <p>Here are your password details:</p>
          <div style="background-color: #f5f5f5; padding: 20px; border-radius: 5px; margin: 20px 0;">
            <p><strong>Title:</strong> ${passwordDetails.title}</p>
            ${passwordDetails.username ? `<p><strong>Username:</strong> <code style="background-color: #fff; padding: 5px 10px; border-radius: 3px;">${passwordDetails.username}</code></p>` : ''}
            <p><strong>Password:</strong> <code style="background-color: #fff; padding: 5px 10px; border-radius: 3px;">${passwordDetails.password}</code></p>
            ${passwordDetails.comment ? `<p><strong>Comment:</strong> ${passwordDetails.comment}</p>` : ''}
          </div>
          <p style="color: #d32f2f; font-weight: bold;">⚠️ Keep this information secure and do not share it with anyone.</p>
          <p style="color: #666; font-size: 12px; margin-top: 30px;">This is an automated message from Password Manager System.</p>
        </div>
      `,
      text: `
        Password Details
        
        Title: ${passwordDetails.title}
        ${passwordDetails.username ? `Username: ${passwordDetails.username}` : ''}
        Password: ${passwordDetails.password}
        ${passwordDetails.comment ? `Comment: ${passwordDetails.comment}` : ''}
        
        ⚠️ Keep this information secure and do not share it with anyone.
        
        This is an automated message from Password Manager System.
      `
    };

    const info = await transporter.sendMail(mailOptions);
    
    // If using Ethereal (test account), log the preview URL
    if (!process.env.EMAIL_SERVICE && !process.env.SMTP_HOST) {
      const previewUrl = nodemailer.getTestMessageUrl(info);
      console.log('\n========================================');
      console.log('📧 PASSWORD EMAIL SENT (TEST MODE)');
      console.log('========================================');
      console.log('To:', toEmail);
      console.log('Title:', passwordDetails.title);
      console.log('\n📬 Preview Email URL:');
      console.log(previewUrl);
      console.log('========================================\n');
    } else {
      console.log('\n========================================');
      console.log('✅ PASSWORD EMAIL SENT VIA GMAIL');
      console.log('========================================');
      console.log('From:', process.env.EMAIL_FROM || process.env.EMAIL_USER);
      console.log('To:', toEmail);
      console.log('Title:', passwordDetails.title);
      console.log('========================================\n');
    }
    
    return info;
  } catch (error) {
    console.error('Error sending password email:', error);
    throw error;
  }
};

module.exports = {
  sendMasterKey,
  sendPasswordDetails
};

