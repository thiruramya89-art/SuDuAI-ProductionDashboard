
const { saveDatabase } = require("./database");
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET;

function createAuthRouter(db) {
    const router = express.Router();

    // Store registered users permanently in SQLite
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL
        )
    `);

    router.post("/register", async (req, res) => {

        try {
            const { username, password } = req.body;

            if (
                typeof username !== "string" ||
                !username.trim() ||
                typeof password !== "string" ||
                password.length < 8
            ) {
                return res.status(400).json({
                    message: "Username and password (minimum 8 characters) are required"
                });
            }

            const cleanUsername = username.trim();

            const existing = db.exec(
                "SELECT id FROM users WHERE username = ?",
                [cleanUsername]
            );

            if (existing.length && existing[0].values.length) {
                return res.status(409).json({
                    message: "Username already exists"
                });
            }

            const hashedPassword = await bcrypt.hash(password, 10);

            db.run(
                "INSERT INTO users (username, password) VALUES (?, ?)",
                [cleanUsername, hashedPassword]
            );
            saveDatabase(db);
            res.status(201).json({
                message: "User registered successfully"
            });
        } catch (error) {
            res.status(500).json({
                message: "Registration failed"
            });
        }
    });

    router.post("/login", async (req, res) => {
        try {
            const { username, password } = req.body;

            if (
                typeof username !== "string" ||
                typeof password !== "string"
            ) {
                return res.status(400).json({
                    message: "Username and password are required"
                });
            }

            const result = db.exec(
                "SELECT * FROM users WHERE username = ?",
                [username.trim()]
            );

            const user = result.length && result[0].values.length
                ? {
                    id: result[0].values[0][0],
                    username: result[0].values[0][1],
                    password: result[0].values[0][2]
                }
                : null;

            if (!user || !(await bcrypt.compare(password, user.password))) {
                return res.status(401).json({
                    message: "Invalid username or password"
                });
            }

            if (!JWT_SECRET) {
                return res.status(500).json({
                    message: "Authentication configuration is missing"
                });
            }

            const token = jwt.sign(
                { id: user.id, username: user.username },
                JWT_SECRET,
                { expiresIn: "1h" }
            );

            res.json({
                message: "Login successful",
                token
            });
        } catch (error) {
            res.status(500).json({
                message: "Login failed"
            });
        }
    });

    return router;
}

function authenticateToken(req, res, next) {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            message: "Access token required"
        });
    }

    if (!JWT_SECRET) {
        return res.status(500).json({
            message: "Authentication configuration is missing"
        });
    }

    jwt.verify(token, JWT_SECRET, (error, user) => {
        if (error) {
            return res.status(403).json({
                message: "Invalid or expired token"
            });
        }

        req.user = user;
        next();
    });
}

module.exports = {
    createAuthRouter,
    authenticateToken
};
