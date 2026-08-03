# Student Authentication & Online Feedback System

## Overview
This project is a Node.js and Express-based web application that provides a simple student authentication system along with an online student feedback portal. Students can register, log in, and submit feedback, while the backend manages authentication and database interactions.

## Features
- Student registration
- Student login with password hashing (bcrypt)
- Session-based authentication
- Online feedback submission
- Static frontend built with HTML, CSS, and JavaScript
- MySQL database integration

## Tech Stack
- **Backend:** Node.js, Express
- **Database:** MySQL
- **Authentication:** bcrypt, express-session
- **Frontend:** HTML, CSS, JavaScript

## Project Structure
```
student-auth/
├── public/              # Frontend files
├── server.js            # Express server
├── db.js                # Database configuration
├── package.json         # Project metadata
└── README.md
```

## Prerequisites
- Node.js (v16 or later)
- MySQL Server

## Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd student-auth
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure the database:
   - Create a MySQL database.
   - Update the database credentials in `db.js`.

4. Start the application:
   ```bash
   npm start
   ```

5. Open your browser and visit:
   ```
   http://localhost:3000
   ```
   (or the port configured in `server.js`).

## Dependencies
- express
- express-session
- bcrypt
- mysql2
- body-parser

## Future Enhancements
- Admin dashboard
- Feedback analytics
- Email verification
- Password reset
- JWT authentication
- Responsive UI improvements


