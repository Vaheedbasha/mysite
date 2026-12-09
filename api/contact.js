const nodemailer = require("nodemailer");

module.exports = async function handler(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed." });
  }

  // Support both JSON bodies and URL-encoded bodies
  const body = req.body || {};
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim();
  const message = String(body.message || "").trim();
  const company = String(body.company || "").trim();

  // Honeypot check (bots fill hidden company field)
  if (company) {
    return res.status(200).json({ ok: true, message: "Thanks — your message has been sent." });
  }

  // Basic validation
  if (!name || name.length < 2) {
    return res.status(422).json({ ok: false, error: "Please enter your name." });
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(422).json({ ok: false, error: "Please enter a valid email address." });
  }
  if (!message || message.length < 10) {
    return res.status(422).json({ ok: false, error: "Please add a little more detail to your message." });
  }

  // Credentials come only from Vercel environment variables
  // (Project -> Settings -> Environment Variables). Never hardcode them here:
  // this file is in a public repository.
  const smtpUser = (process.env.SMTP_USER || "").trim();
  const smtpPass = (process.env.SMTP_PASS || "").replace(/\s+/g, "");
  const mailTo = (process.env.MAIL_TO || "").trim() || smtpUser;

  if (!smtpUser || !smtpPass) {
    console.error("Contact form is not configured: set SMTP_USER and SMTP_PASS in Vercel.");
    return res.status(503).json({
      ok: false,
      error: "The contact form is not available right now.",
    });
  }

  const esc = (s) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: Number(process.env.SMTP_PORT) || 587,
      secure: false, // 587 uses STARTTLS
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
      connectionTimeout: 10000,
    });

    await transporter.sendMail({
      from: `"Vaheed Basha — Portfolio" <${smtpUser}>`,
      to: mailTo,
      replyTo: { name, address: email },
      subject: `New enquiry from portfolio: ${name}`,
      text: `New enquiry from the portfolio website\n\nName: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
      html: `
        <div style="font-family: Arial, sans-serif; font-size: 15px; color: #222; max-width: 600px; line-height: 1.6;">
          <h2 style="color: #FF8A14; margin-top: 0;">New enquiry from portfolio website</h2>
          <table cellpadding="6" cellspacing="0" style="font-size: 14px; color: #222; margin-bottom: 16px;">
            <tr><td><strong>Name:</strong></td><td>${esc(name)}</td></tr>
            <tr><td><strong>Email:</strong></td><td><a href="mailto:${esc(email)}">${esc(email)}</a></td></tr>
          </table>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 16px 0;" />
          <p><strong>Message:</strong></p>
          <div style="white-space: pre-wrap; background: #f9f9f9; padding: 12px 16px; border-radius: 6px; border: 1px solid #eee;">${esc(message)}</div>
        </div>
      `,
    });

    return res.status(200).json({ ok: true, message: "Thanks — your message has been sent." });
  } catch (err) {
    console.error("Vercel mail delivery error:", err);
    return res.status(500).json({
      ok: false,
      error: "Your message could not be sent right now.",
    });
  }
};
