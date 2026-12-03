
const pool = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { randomUUID } = require("crypto");

// Normalize Indian mobile numbers
const normalizePhone = (phone) => {
    const rawPhone = phone.trim().replace(/[\s-]/g, "");

    const nationalPhone = rawPhone.replace(
        /^(?:\+91|91)(?=[6-9]\d{9}$)/,
        ""
    );

    if (!/^[6-9]\d{9}$/.test(nationalPhone)) {
        return null;
    }

    return `+91${nationalPhone}`;
};

// =============================================
// REGISTER CANDIDATE
// =============================================

const registerCandidate = async (req, res) => {
    try {
        const {
            first_name,
            last_name = "",
            email,
            phone,
            password
        } = req.body || {};

        // Validate input types
        if (
            typeof first_name !== "string" ||
            typeof last_name !== "string" ||
            typeof email !== "string" ||
            typeof phone !== "string" ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                message: "Please provide valid registration details."
            });
        }

        const cleanFirstName = first_name.trim();
        const cleanLastName = last_name.trim();
        const cleanEmail = email.trim().toLowerCase();
        const cleanPhone = normalizePhone(phone);

        // Validate required fields
        if (!cleanFirstName || !cleanEmail || !phone.trim() || !password.trim()) {
            return res.status(400).json({
                message: "Please fill in all required fields."
            });
        }

        // Validate names
        const namePattern = /^[\p{L}\p{M}\s.'’\-]+$/u;

        const isValidName = (name) =>
            name.length <= 80 &&
            namePattern.test(name) &&
            /\p{L}/u.test(name);

        if (
            !isValidName(cleanFirstName) ||
            (cleanLastName && !isValidName(cleanLastName))
        ) {
            return res.status(400).json({
                message: "Please enter a valid name."
            });
        }

        // Validate email
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (
            !emailPattern.test(cleanEmail) ||
            cleanEmail.length > 255
        ) {
            return res.status(400).json({
                message: "Please enter a valid email address."
            });
        }

        // Validate mobile number
        if (!cleanPhone) {
            return res.status(400).json({
                message: "Enter a valid 10-digit Indian mobile number."
            });
        }

        // Validate password
        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters."
            });
        }

        // bcrypt supports a maximum of 72 bytes
        if (Buffer.byteLength(password, "utf8") > 72) {
            return res.status(400).json({
                message: "Password is too long. Maximum 72 bytes."
            });
        }

        // Support existing phone numbers stored without +91
        const nationalPhone = cleanPhone.slice(3);

        // Check duplicate email or phone
        const [existingUsers] = await pool.execute(
            `SELECT id FROM users
             WHERE email = ?
             OR phone IN (?, ?, ?)
             LIMIT 1`,
            [
                cleanEmail,
                cleanPhone,
                nationalPhone,
                `91${nationalPhone}`
            ]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                message: "Email or phone number is already registered."
            });
        }

        // Secure password hashing
        const passwordHash = await bcrypt.hash(password, 12);
        const userId = randomUUID();

        const connection = await pool.getConnection();

        try {
            await connection.beginTransaction();

            // Create candidate account
            await connection.execute(
                `INSERT INTO users
                (
                    id,
                    first_name,
                    last_name,
                    email,
                    phone,
                    password_hash,
                    role
                )
                VALUES (?, ?, ?, ?, ?, ?, 'candidate')`,
                [
                    userId,
                    cleanFirstName,
                    cleanLastName,
                    cleanEmail,
                    cleanPhone,
                    passwordHash
                ]
            );

            // Create onboarding progress
            await connection.execute(
                `INSERT INTO onboarding_progress
                (
                    user_id,
                    current_step,
                    total_steps,
                    skipped_steps
                )
                VALUES (?, 1, 6, JSON_ARRAY())`,
                [userId]
            );

            await connection.commit();

            return res.status(201).json({
                message: "DeafJobs account created successfully!",
                user: {
                    id: userId,
                    first_name: cleanFirstName,
                    last_name: cleanLastName,
                    email: cleanEmail,
                    phone: cleanPhone,
                    role: "candidate"
                }
            });

        } catch (error) {
            await connection.rollback();
            throw error;

        } finally {
            connection.release();
        }

    } catch (error) {
        console.error("Registration error:", error.code || error.name);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "Email or phone number is already registered."
            });
        }

        return res.status(500).json({
            message: "Registration failed. Please try again."
        });
    }
};

// =============================================
// LOGIN CANDIDATE
// =============================================

const loginCandidate = async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: "Email and password are required."
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        const [users] = await pool.execute(
            `SELECT
                id,
                first_name,
                last_name,
                email,
                phone,
                password_hash,
                role
             FROM users
             WHERE email = ?
             LIMIT 1`,
            [cleanEmail]
        );

        if (users.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const user = users[0];

        const passwordMatch = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        if (user.role !== "candidate") {
            return res.status(403).json({
                message: "Candidate account required."
            });
        }

        // Generate JWT
        const token = jwt.sign(
            {
                id: user.id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1h"
            }
        );

        return res.json({
            message: "Login successful!",
            token,
            user: {
                id: user.id,
                first_name: user.first_name,
                last_name: user.last_name,
                email: user.email,
                phone: user.phone,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login error:", error.code || error.name);

        return res.status(500).json({
            message: "Login failed. Please try again."
        });
    }
};

module.exports = {
    registerCandidate,
    loginCandidate
};
