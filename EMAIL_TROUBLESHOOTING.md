# Email Not Received? Here's How to Fix It

## 🔍 Check the Console First!

When you click "Generate Master Key", **check the VS Code terminal/console** where your server is running. You should see:

```
========================================
📧 EMAIL SENT (TEST MODE)
========================================
To: your-email@example.com
Master Username: abc123def456
Master Password: xyz789uvw012
📬 Preview Email URL:
https://ethereal.email/message/...
========================================
```

**The master key credentials are displayed right there in the console!**

## Two Options:

### Option 1: Use Test Mode (Current - No Setup Needed)

1. **Look at the VS Code terminal** where `npm run dev` is running
2. You'll see the **Master Username** and **Master Password** printed
3. Copy those credentials - that's your master key!
4. (Optional) Click the **Preview Email URL** to see the email in a browser

### Option 2: Configure Gmail to Send Real Emails

If you want to receive emails in your actual inbox:

1. **Enable 2-Step Verification** on your Google account
   - Go to: https://myaccount.google.com/security
   - Enable "2-Step Verification"

2. **Generate App Password**
   - Go to: https://myaccount.google.com/apppasswords
   - Select "Mail" and "Other (Custom name)"
   - Name it "Password Manager"
   - Copy the 16-character password (looks like: `abcd efgh ijkl mnop`)

3. **Update your `.env` file:**
   ```
   PORT=5000
   NODE_ENV=development
   
   EMAIL_SERVICE=gmail
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASSWORD=abcdefghijklmnop
   EMAIL_FROM=your-email@gmail.com
   ```
   (Remove spaces from the app password: `abcdefghijklmnop`)

4. **Restart the server:**
   - Stop the server (Ctrl + C)
   - Run `npm run dev` again

5. **Try generating master key again** - it should now send to your real email!

## Still Not Working?

### Check These:

1. **Is the server running?** Look for "Server is running on port 5000"
2. **Check for errors** in the console - any red error messages?
3. **Did you register first?** Make sure you registered with the email you're trying to use
4. **Check `.env` file** - make sure it exists in the root folder

### Common Errors:

**"Email not registered"**
- You need to register first with that email address
- Go to Register page and create an account

**"Failed to send email"**
- Check your `.env` configuration
- For Gmail: Make sure you're using App Password, not regular password
- Check console for detailed error messages

## Quick Test:

1. Register a new user with your email
2. Go to Login page
3. Enter your email
4. Click "Generate Master Key"
5. **Check the VS Code terminal** - the credentials are there!




