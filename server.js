const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

// Database connection
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "isaaa07",   // change if your password is different
    database: "messageDB"
});

db.connect(err => {
    if (err) {
        console.log("Database connection failed:", err);
        return;
    }
    console.log("MariaDB Connected");
});

// API endpoint
app.post("/submit", (req, res) => {
    const { name, message } = req.body;

    const sql = "INSERT INTO responses (name, message) VALUES (?, ?)";
    db.query(sql, [name, message], (err, result) => {
        if (err) {
            console.log(err);
            res.json({ message: "Error saving message" });
        } else {
            res.json({ message: "Submitted Successfully!" });
        }
    });
});

app.listen(4000, () => console.log("Server running on http://localhost:4000"));
