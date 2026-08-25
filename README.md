# Gmail SMTP Mailer

A lightweight, dependency-minimal Node.js tool for sending personalized bulk/outreach emails using Gmail SMTP, Nodemailer, and a simple `recipients.json` file.

## Project Structure
```
gmail-smtp-mailer/
├── index.js          # Core email sending engine with templating support
├── recipients.json   # Simple JSON array with recipient details
├── .env              # Gmail credentials & config (git ignored)
├── .env.example      # Sample environment variables
├── .gitignore        # Ignores .env, node_modules, etc.
└── package.json      # Dependencies and scripts
```

## Setup Instructions

1. **Install dependencies:**
   ```bash
   cd ~/Desktop/gmail-smtp-mailer
   npm install
   ```

2. **Configure your Gmail credentials in `.env`:**
   - Set `GMAIL_USER` to your Gmail address.
   - Set `GMAIL_APP_PASS` to your 16-character Google App Password.
   - Set `SENDER_NAME` to your display name.
   - `SEND_DELAY_MS` defaults to `2000` (2 seconds delay between emails).

3. **Update recipients in `recipients.json`:**
   ```json
   [
     {
       "name": "John",
       "email": "john@example.com",
       "company": "ABC Company"
     }
   ]
   ```

4. **Send emails:**
   ```bash
   npm run send
   ```
