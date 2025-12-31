# Deadline Reminder Bot

A web-based deadline reminder bot using Node.js, Express, MongoDB, and Nodemailer.

## Setup

1. **Install Node.js** (includes npm): Download from [nodejs.org](https://nodejs.org/en/download/) (LTS version).

2. **Install MongoDB**: If using local MongoDB, install from [mongodb.com](https://www.mongodb.com/try/download/community) and start the service.

3. **Clone or copy the project** to your machine.

4. **Configure environment**:
   - Copy `Backend/.env.example` to `Backend/.env`.
   - Update `MONGO_URI` to your MongoDB connection string.
   - Update `EMAIL_USER` and `EMAIL_PASS` if enabling email reminders (use app password for Gmail).

5. **Install dependencies**:
   ```bash
   cd Backend
   npm install
   ```

## Run

- **Start backend only** (for development):
  ```bash
  cd Backend
  npm run dev
  ```
  - API: http://localhost:3000
  - Open `Frontend/index.html` in your browser.

- **Start backend + frontend together**:
  ```bash
  cd Backend
  npm run dev:all
  ```
  - Backend API: http://localhost:3000
  - Frontend: http://localhost:8080

## Features

- Add reminders with student name, email, assignment, and due date.
- View all reminders with days left.
- Manually trigger reminder emails (if configured).
- Auto-checks every hour for due reminders.

## Notes

- Email sending is commented out in `server.js` for safety. Uncomment and configure `.env` to enable.
- Uses local MongoDB by default; update `MONGO_URI` for cloud MongoDB (e.g., MongoDB Atlas).