const nodemailer = require('nodemailer');

function createTransporterFromEnv() {
  const {
    SMTP_HOST,
    SMTP_PORT,
    SMTP_SECURE,
    SMTP_USER,
    SMTP_PASS,
    SMTP_FROM,
    CONTACT_TO_EMAIL,
  } = process.env;

  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
    throw new Error('SMTP environment variables are not fully configured');
  }

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: String(SMTP_SECURE || '').toLowerCase() === 'true' || Number(SMTP_PORT) === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });

  return { transporter, fromEmail: SMTP_FROM || SMTP_USER, toEmail: CONTACT_TO_EMAIL || SMTP_FROM || SMTP_USER };
}

exports.sendContactEmail = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body || {};
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    const { transporter, fromEmail, toEmail } = createTransporterFromEnv();

    const mailOptions = {
      from: `Website Contact <${fromEmail}>`,
      to: toEmail,
      replyTo: email,
      subject: `Contact Form: ${subject}`,
      text: `You received a new contact form submission.\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}`,
      html: `
        <div style="font-family: Arial, sans-serif; line-height:1.6;">
          <h2>New Contact Form Submission</h2>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Subject:</strong> ${subject}</p>
          <p><strong>Message:</strong></p>
          <p>${String(message).replace(/\n/g, '<br/>')}</p>
        </div>
      `,
    };

    await transporter.verify();
    const info = await transporter.sendMail(mailOptions);

    return res.json({ success: true, message: 'Message sent', id: info.messageId });
  } catch (error) {
    console.error('sendContactEmail error:', error);
    return res.status(500).json({ success: false, message: 'Failed to send message', error: error.message });
  }
};


