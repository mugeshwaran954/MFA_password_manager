# Multi-Factor Authentication Password Manager

A secure password manager system with multi-factor authentication built with React.js frontend and Node.js/Express backend.

## Features

- ✅ User Registration with email, username, and password
- ✅ Secure password storage with bcrypt hashing
- ✅ SQLite database for user data
- ✅ First Layer Authentication: Master Key Generation via Email
- ✅ Email service integration for sending master keys
- ✅ Modern, responsive UI with React.js

## Project Structure

```
CN project/
├── client/                 # React.js frontend
│   ├── public/
│   ├── src/
│   │   ├── pages/         # React pages (Home, Register, Login)
│   │   ├── services/      # API service layer
│   │   └── App.js         # Main React app
│   └── package.json
├── server/                # Node.js/Express backend
│   ├── config/           # Database configuration
│   ├── routes/           # API routes
│   ├── services/         # Email service
│   └── index.js          # Server entry point
├── data/                 # Database files (auto-created)
├── package.json          # Root package.json
└── README.md
```

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Email account for sending emails (Gmail recommended for development)

## Installation

### 1. Install Dependencies

From the root directory, run:

```bash
npm run install-all
```

This will install dependencies for both the root project and the React client.

### 2. Configure Email Service

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` and configure your email settings:

#### Option 1: Gmail (Recommended for Development)

1. Enable 2-Step Verification on your Google account
2. Generate an App Password: https://myaccount.google.com/apppasswords
3. Update `.env`:

```env
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password-here
EMAIL_FROM=your-email@gmail.com
```

#### Option 2: Custom SMTP

```env
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
EMAIL_USER=your-email@example.com
EMAIL_PASSWORD=your-password
EMAIL_FROM=noreply@example.com
```

#### Option 3: Test Mode (Ethereal Email)

If you don't configure email settings, the system will use Ethereal Email for testing. Check the console for preview URLs.

## Running the Application

### Development Mode

Run both frontend and backend simultaneously:

```bash
npm run dev
```

This will start:
- Backend server on `http://localhost:5000`
- React frontend on `http://localhost:3000`

### Run Separately

**Backend only:**
```bash
npm run server
```

**Frontend only:**
```bash
npm run client
```

## Usage

### 1. Home Page
- Navigate to `http://localhost:3000`
- You'll see two buttons: **Register** and **Login**

### 2. Registration
- Click **Register** button
- Fill in:
  - Email address
  - Username
  - Password
  - Confirm Password
- Click **Register**
- On success, you'll see a success message and be redirected to home page
- User data is stored in SQLite database

### 3. Login (First Layer - Master Key Generation)
- Click **Login** button
- Enter your registered email address
- Click **Generate Master Key**
- System checks if email is registered:
  - ✅ **If registered**: Random username and password are generated and sent to your email
  - ❌ **If not registered**: Error message "Email not registered" is displayed

## API Endpoints

### POST `/api/auth/register`
Register a new user.

**Request Body:**
```json
{
  "email": "user@example.com",
  "username": "username",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Registration successful!",
  "userId": 1
}
```

### POST `/api/auth/generate-master-key`
Generate and send master key to registered email.

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Master key has been sent to your email address"
}
```

**Response (Error):**
```json
{
  "success": false,
  "message": "Email not registered"
}
```

## Database

The application uses SQLite database stored in `data/password_manager.db`.

**Users Table Schema:**
- `id` - Primary key
- `email` - Unique email address
- `username` - Unique username
- `password` - Bcrypt hashed password
- `created_at` - Timestamp

## Security Features

- ✅ Passwords are hashed using bcrypt (10 rounds)
- ✅ SQL injection protection (parameterized queries)
- ✅ Email validation
- ✅ Secure random master key generation
- ✅ CORS enabled for API

## Next Steps (Future Implementation)

- [ ] Second layer authentication (TOTP/2FA)
- [ ] Password storage and management
- [ ] Session management
- [ ] Password strength validation
- [ ] Account recovery

## Troubleshooting

### Email not sending
- Check your `.env` configuration
- For Gmail, ensure you're using an App Password, not your regular password
- Check console logs for error messages
- If using test mode, check console for Ethereal preview URL

### Database errors
- Ensure the `data/` directory is writable
- Delete `data/password_manager.db` to reset the database

### Port already in use
- Change `PORT` in `.env` for backend
- React dev server port can be changed in `client/package.json`

## Technologies Used

- **Frontend**: React.js, React Router, Axios
- **Backend**: Node.js, Express.js
- **Database**: SQLite3
- **Security**: bcryptjs
- **Email**: Nodemailer
- **Styling**: CSS3

## License

This project is for educational purposes (Computer Networks course).




