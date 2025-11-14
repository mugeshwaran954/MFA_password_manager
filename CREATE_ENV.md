# How to Create .env File in VS Code

## Quick Steps:

1. **In VS Code, right-click in the file explorer** (left sidebar) on the root folder
2. Click **"New File"**
3. Type exactly: **`.env`** (with the dot at the beginning)
4. Copy and paste this content:

```
PORT=5000
NODE_ENV=development
```

5. **Save the file** (Ctrl + S)

That's it! The file is ready to use.

## Optional: Configure Email Later

If you want to use Gmail for sending emails, uncomment and fill in these lines in `.env`:

```
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=your-email@gmail.com
```

**For now, you can leave it empty** - the system will use test mode and show email preview URLs in the console.

## Note:
- The `.env` file might be hidden in VS Code file explorer
- To see hidden files: Click the **gear icon** (⚙️) in file explorer → **"Show Hidden Files"**
- Or just create it - it will work even if you can't see it!




