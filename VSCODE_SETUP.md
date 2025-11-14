# How to Run in VS Code

## Step-by-Step Instructions

### 1. Open Project in VS Code

1. Open VS Code
2. Click **File** → **Open Folder**
3. Navigate to: `C:\Users\Admin\OneDrive\Desktop\CN project`
4. Click **Select Folder**

### 2. Open Terminal in VS Code

- Press `Ctrl + `` (backtick) to open integrated terminal
- Or go to **Terminal** → **New Terminal**

### 3. Install Dependencies

In the terminal, run:

```bash
npm run install-all
```

This will install:
- Backend dependencies (Express, SQLite, etc.)
- Frontend dependencies (React, React Router, etc.)

**Note:** This may take a few minutes the first time.

### 4. Configure Email Service

1. In VS Code, right-click on `.env.example` → **Copy**
2. Create a new file named `.env` (in the root folder)
3. Copy the contents from `.env.example` to `.env`
4. Edit `.env` with your email settings (see SETUP.md for details)

**For Gmail (Recommended):**
```env
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=your-email@gmail.com
```

**Or leave it empty for test mode** (emails will be logged to console)

### 5. Run the Application

You have two options:

#### Option A: Run Both Frontend and Backend Together (Recommended)

In the terminal, run:
```bash
npm run dev
```

This starts both servers:
- Backend: http://localhost:5000
- Frontend: http://localhost:3000

#### Option B: Run Separately (Useful for Debugging)

**Terminal 1 - Backend:**
```bash
npm run server
```

**Terminal 2 - Frontend:**
```bash
npm run client
```

To open a second terminal in VS Code:
- Click the **+** button in the terminal panel
- Or press `Ctrl + Shift + `` (backtick)

### 6. Open in Browser

1. Wait for both servers to start
2. You should see:
   - `Server is running on port 5000`
   - `webpack compiled successfully`
3. Open your browser and go to: **http://localhost:3000**

### 7. Test the Application

1. Click **Register** button
2. Fill in the form and register a user
3. Click **Login** button
4. Enter your email and generate master key
5. Check your email (or console if using test mode)

## VS Code Tips

### Multiple Terminals
- Click the **split terminal** icon (or `Ctrl + Shift + 5`) to split terminal
- Use tabs to switch between terminals

### Debugging
- Set breakpoints by clicking left of line numbers
- Use the Debug panel (Ctrl + Shift + D) to start debugging

### File Explorer
- Use `Ctrl + B` to toggle the sidebar
- Use `Ctrl + P` to quickly open files

### Auto-save
- VS Code auto-saves by default
- React will hot-reload when you save files

## Troubleshooting

### "npm is not recognized"
- Install Node.js from https://nodejs.org/
- Restart VS Code after installation

### Port Already in Use
- Close other applications using port 3000 or 5000
- Or change ports in `.env` (backend) and `client/package.json` (frontend)

### Module Not Found Errors
- Run `npm run install-all` again
- Delete `node_modules` folders and reinstall

### Database Errors
- Make sure the `data/` folder exists (it's created automatically)
- Check file permissions

## Quick Commands Reference

```bash
# Install all dependencies
npm run install-all

# Run both frontend and backend
npm run dev

# Run only backend
npm run server

# Run only frontend (from root)
cd client && npm start

# Stop server
Press Ctrl + C in terminal
```




