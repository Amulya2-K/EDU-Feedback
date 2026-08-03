const mysql = require('mysql2');

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',        // change if needed
    password: 'Amul@2005',        // enter your password if you have one
    database: 'student_auth'
});

db.connect((err) => {
    if (err) {
        console.error('Database connection failed:', err.stack);
        return;
    }
    console.log('✅ Connected to MySQL database.');
});

module.exports = db;

