# Gmail Setup Instructions

## Step 1: Create .env File

1. In VS Code, right-click in the file explorer (left sidebar) on the root folder
2. Click **"New File"**
3. Type exactly: **`.env`** (with the dot at the beginning)
4. Copy and paste this content:

```
PORT=5000
NODE_ENV=development

EMAIL_SERVICE=gmail
EMAIL_USER=vardhan02092005@gmail.com
EMAIL_PASSWORD=YOUR_16_CHAR_APP_PASSWORD_HERE
EMAIL_FROM=vardhan02092005@gmail.com
```

5. Replace `YOUR_16_CHAR_APP_PASSWORD_HERE` with your actual 16-character app password (remove any spaces)
6. Save the file (Ctrl + S)

## Step 2: Restart Server

1. Stop the server (Ctrl + C in terminal)
2. Run: `npm run dev`
3. Try generating master key again

## How It Works

- When a user registers with email (e.g., jothima02092005@gmail.com)
- When they login and generate master key
- The master key will be sent to THEIR registered email (jothima02092005@gmail.com)
- The email will be sent FROM your Gmail account (vardhan02092005@gmail.com)

## Important Notes

- The app password should be 16 characters without spaces
- Make sure 2-Step Verification is enabled on vardhan02092005@gmail.com
- The email is sent TO the registered user's email address




