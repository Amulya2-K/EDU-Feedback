const express = require("express");
const mysql = require("mysql2");
const bodyParser = require("body-parser");
const bcrypt = require("bcrypt");
const cors = require("cors");
const session = require('express-session');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static("public"));

// MySQL connection
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Amul@2005", // Update this if you have a password for MySQL
    database: "student_auth"
});

db.connect(err => {
    if (err) {
        console.error("Database connection failed:", err.stack);
        return;
    }
    console.log("Connected to MySQL");
});

// Middleware for session handling
app.use(session({
    secret: 'your-secret-key',
    resave: false,
    saveUninitialized: true
}));

// Student Signup Route
app.post('/signup', async (req, res) => {
    const { username, password, userType, rollNumber, branch } = req.body;

    try {
        let query = '';
        if (userType === 'student') {
            query = "SELECT * FROM students WHERE username = ?";
        } else if (userType === 'admin') {
            query = "SELECT * FROM admin_credentials WHERE username = ?";
        }

        db.query(query, [username], async (err, results) => {
            if (err) {
                return res.json({ success: false, message: "Database error." });
            }

            if (results.length > 0) {
                return res.json({ success: false, message: "Username already exists!" });
            }

            const hashedPassword = await bcrypt.hash(password, 10);

            if (userType === 'student') {
                const studentQuery = "INSERT INTO students (username, password, roll_number, branch) VALUES (?, ?, ?, ?)";
                db.query(studentQuery, [username, hashedPassword, rollNumber, branch], (err, result) => {
                    if (err) {
                        return res.json({ success: false, message: "Error creating student account." });
                    }
                    res.json({ success: true, message: "Student account created successfully!" });
                });
            } else if (userType === 'admin') {
                const adminQuery = "INSERT INTO admin_credentials (username, password) VALUES (?, ?)";
                db.query(adminQuery, [username, hashedPassword], (err, result) => {
                    if (err) {
                        return res.json({ success: false, message: "Error creating admin account." });
                    }
                    res.json({ success: true, message: "Admin account created successfully!" });
                });
            }
        });
    } catch (error) {
        console.error('Error during signup:', error);
        res.json({ success: false, message: 'Error creating account.' });
    }
});

// Student Login Route
app.post("/student-login", (req, res) => {
    const { rollNumber, password, branch } = req.body;
    console.log("Received login data:", { rollNumber, password, branch }); // Debug log

    const query = "SELECT * FROM students WHERE roll_number = ? AND branch = ?";
    db.query(query, [rollNumber, branch], async (err, results) => {
        if (err) {
            console.error("Database error:", err);
            return res.json({ success: false, message: "Database error" });
        }

        if (results.length === 0) {
            console.log("No student found with this roll number and branch."); // Debug log
            return res.json({ success: false, message: "Invalid credentials" });
        }

        const student = results[0];
        const isMatch = await bcrypt.compare(password, student.password);

        if (isMatch) {
            console.log("Login successful for student:", rollNumber); // Debug log
            req.session.rollNumber = student.roll_number;
            req.session.branch = student.branch;
            return res.json({ success: true });
        } else {
            console.log("Password mismatch for student:", rollNumber); // Debug log
            return res.json({ success: false, message: "Invalid credentials" });
        }
    });
});

// Admin Login Route
app.post("/admin-login", async (req, res) => {
    const { username, password } = req.body;

    const query = "SELECT * FROM admin_credentials WHERE username = ?";
    db.query(query, [username], async (err, results) => {
        if (err) {
            console.error("Admin login error:", err);
            return res.json({ success: false, message: "Database error" });
        }

        if (results.length === 0) {
            return res.json({ success: false, message: "Invalid credentials" });
        }

        const admin = results[0];
        const isMatch = await bcrypt.compare(password, admin.password);

        if (isMatch) {
            req.session.admin = true; // Store session as logged-in admin
            return res.json({ success: true });
        } else {
            return res.json({ success: false, message: "Invalid credentials" });
        }
    });
});

// Submit Feedback Route
app.post("/api/feedback", (req, res) => {
    const { subject, responses } = req.body;

    if (!req.session.rollNumber || !req.session.branch) {
        return res.status(401).send({ message: 'You must be logged in to submit feedback' });
    }

    const query = `
        INSERT INTO feedback (roll_number, section, subject, responses)
        VALUES (?, ?, ?, ?)
    `;
    const responsesJson = JSON.stringify(responses);
    db.query(query, [req.session.rollNumber, req.session.branch, subject, responsesJson], (err, result) => {
        if (err) {
            console.error("Feedback insert error:", err);
            return res.status(500).json({ success: false, message: "Error saving feedback." });
        }
        res.json({ success: true });
    });
});

// Admin View Feedback Route
app.get("/api/feedback", (req, res) => {
    // Check if the admin session exists
    if (!req.session.admin) {
        return res.status(403).json({ success: false, message: "You must be an admin to view feedback" });
    }

    // Query to fetch feedback from the database
    const query = "SELECT * FROM feedback";
    db.query(query, (err, results) => {
        if (err) {
            console.error("Fetch feedback error:", err);
            return res.status(500).json({ success: false, message: "Error fetching feedback." });
        }
        res.json(results); // Send feedback data as JSON
    });
});
app.get("/api/overall-feedback", (req, res) => {
    if (!req.session.admin) {
        return res.status(403).json({ success: false, message: "Unauthorized" });
    }

    const query = `
        SELECT 
            subject AS facultyName,
            COUNT(*) AS studentCount,
            ROUND(AVG(JSON_EXTRACT(responses, '$.overall')) * 2, 1) AS avgRating,
            CASE
                WHEN AVG(JSON_EXTRACT(responses, '$.overall')) >= 4.5 THEN 'Excellent'
                WHEN AVG(JSON_EXTRACT(responses, '$.overall')) >= 3.5 THEN 'Good'
                ELSE 'Needs Improvement'
            END AS overallFeedback
        FROM feedback
        GROUP BY subject
    `;

    db.query(query, (err, results) => {
        if (err) {
            console.error("Error fetching overall feedback:", err);
            return res.status(500).json({ message: "Server error" });
        }
        res.json(results);
    });
});



// Start Server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
