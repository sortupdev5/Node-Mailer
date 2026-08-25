require("dotenv").config();

const nodemailer = require("nodemailer");
const recipients = require("./recipients.json");

const {
  GMAIL_USER,
  GMAIL_APP_PASS,
  SENDER_NAME,
  SEND_DELAY_MS = 2000,
} = process.env;

if (!GMAIL_USER || !GMAIL_APP_PASS || !SENDER_NAME) {
  console.error("❌ Missing required environment variables in .env file.");
  console.error("Please configure GMAIL_USER, GMAIL_APP_PASS, and SENDER_NAME.");
  process.exit(1);
}

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: GMAIL_USER,
    pass: GMAIL_APP_PASS,
  },
});

const delay = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

function log(message) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${message}`);
}

/**
 * Reusable email templates with placeholder tags:
 * {{name}}, {{company}}, {{email}}, {{senderName}}
 */
const EMAIL_TEMPLATE = {
  subject: "Hello {{name}}",
  text: `Hi {{name}},

I wanted to reach out to {{company}}.

This is a personalized email sent using Gmail SMTP and Nodemailer.

Best regards,
{{senderName}}`,
  html: `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #222;">
      <p>Hi {{name}},</p>
      <p>
        I wanted to reach out to
        <strong>{{company}}</strong>.
      </p>
      <p>
        This is a personalized email sent using
        <strong>Gmail SMTP and Nodemailer</strong>.
      </p>
      <p>
        Best regards,<br>
        <strong>{{senderName}}</strong>
      </p>
    </div>
  `,
};

function renderTemplate(template, data) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => data[key] ?? "");
}

function createEmail(recipient) {
  const templateData = {
    name: recipient.name || "",
    email: recipient.email || "",
    company: recipient.company || "",
    senderName: SENDER_NAME,
  };

  return {
    from: `"${SENDER_NAME}" <${GMAIL_USER}>`,
    to: recipient.email,
    subject: renderTemplate(EMAIL_TEMPLATE.subject, templateData),
    text: renderTemplate(EMAIL_TEMPLATE.text, templateData),
    html: renderTemplate(EMAIL_TEMPLATE.html, templateData),
  };
}

async function sendEmails() {
  try {
    console.log("🔄 Verifying Gmail SMTP connection...");

    await transporter.verify();

    console.log("✅ Gmail SMTP connection successful.");
    console.log(`📧 Total recipients: ${recipients.length}`);

    for (let i = 0; i < recipients.length; i++) {
      const recipient = recipients[i];

      try {
        const email = createEmail(recipient);
        const info = await transporter.sendMail(email);

        log(`SUCCESS | ${recipient.email} | messageId=${info.messageId}`);
      } catch (error) {
        log(`FAILED | ${recipient.email} | error=${error.message}`);
      }

      // Delay between emails to avoid hitting Gmail rate limits
      if (i < recipients.length - 1) {
        await delay(Number(SEND_DELAY_MS));
      }
    }

    console.log("✅ Email dispatch completed.");
  } catch (error) {
    log(`SMTP ERROR | ${error.message}`);
    console.error("❌ SMTP connection failed:", error.message);
  }
}

sendEmails();
