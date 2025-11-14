# Quick Setup Guide

## Step 1: Install Dependencies

```bash
npm run install-all
```

## Step 2: Configure Email (Choose One Option)

### Option A: Gmail (Recommended)

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Enable 2-Step Verification on your Google account

3. Generate App Password:
   - Go to: https://myaccount.google.com/apppasswords
   - Select "Mail" and "Other (Custom name)"
   - Enter "Password Manager" as the name
   - Copy the 16-character password

4. Edit `.env` file:
   ```env
   EMAIL_SERVICE=gmail
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASSWORD=your-16-char-app-password
   EMAIL_FROM=your-email@gmail.com
   ```

### Option B: Test Mode (No Configuration Needed)

If you don't configure email, the system will use Ethereal Email for testing. Check the console for preview URLs when emails are sent.

## Step 3: Run the Application

```bash
npm run dev
```

This starts:
- Backend: http://localhost:5000
- Frontend: http://localhost:3000

## Step 4: Test the Application

1. Open http://localhost:3000 in your browser
2. Click "Register" and create an account
3. Click "Login" and enter your email
4. Click "Generate Master Key"
5. Check your email (or console for test mode) for the master key

## Troubleshooting

**Email not working?**
- For Gmail: Make sure you're using an App Password, not your regular password
- Check `.env` file is in the root directory
- Check console for error messages

**Port already in use?**
- Change `PORT=5000` in `.env` for backend
- React uses port 3000 by default (can be changed in `client/package.json`)

**Database errors?**
- Delete `data/password_manager.db` to reset
- Make sure `data/` directory is writable




