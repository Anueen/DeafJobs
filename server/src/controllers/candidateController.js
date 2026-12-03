
const pool = require("../config/db");

const getCandidateDashboard = async (req, res) => {
    try {
        const [users] = await pool.execute(
            `SELECT id, first_name, last_name, email, phone, role, created_at
       FROM users
       WHERE id = ? AND role = 'candidate'
       LIMIT 1`,
            [req.user.id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                message: "Candidate not found."
            });
        }

        const [profiles] = await pool.execute(
            `SELECT experience_band, city, state,
              open_to_relocate, remote_only,
              salary_min_lpa, salary_max_lpa, hide_salary
       FROM candidate_profiles
       WHERE user_id = ?
       LIMIT 1`,
            [req.user.id]
        );

        return res.json({
            message: "Welcome to DeafJobs!",
            user: users[0],
            profile: profiles[0] || null
        });

    } catch (error) {
        console.error("Dashboard error:", error);

        return res.status(500).json({
            message: "Unable to load dashboard."
        });
    }
};

const getEducationLevels = async (req, res) => {
    try {
        const [levels] = await pool.execute(
            "SELECT id, label FROM education_levels ORDER BY id"
        );

        res.json({
            message: "Education options loaded!",
            education_levels: levels
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Unable to load education options."
        });
    }
};

const getCandidateEducation = async (req, res) => {
    try {
        const [education] = await pool.execute(
            `SELECT
         ue.id,
         el.label AS education_level,
         ue.course_name,
         ue.institute,
         ue.year_passed
       FROM user_education ue
       JOIN education_levels el ON ue.level_id = el.id
       WHERE ue.user_id = ?
       ORDER BY ue.year_passed DESC`,
            [req.user.id]
        );

        res.json({
            message: "Education records loaded!",
            education
        });

    } catch (error) {
        console.error("Education fetch error:", error);

        res.status(500).json({
            message: "Unable to load education records."
        });
    }
};

const addEducation = async (req, res) => {
    try {
        const { level_id, course_name, institute, year_passed } = req.body || {};

        if (
            !level_id ||
            typeof institute !== "string" ||
            !institute.trim() ||
            !year_passed ||
            (
                course_name != null &&
                typeof course_name !== "string"
            )
        ) {
            return res.status(400).json({
                message: "Please provide valid education details."
            });
        }

        const levelId = Number(level_id);
        const year = Number(year_passed);
        const currentYear = new Date().getFullYear();

        if (!Number.isInteger(levelId) || !Number.isInteger(year)) {
            return res.status(400).json({
                message: "Invalid education level or passing year."
            });
        }

        if (year < 1960 || year > currentYear + 5) {
            return res.status(400).json({
                message: "Please enter a valid passing year."
            });
        }

        const [levels] = await pool.execute(
            "SELECT id FROM education_levels WHERE id = ?",
            [levelId]
        );

        if (levels.length === 0) {
            return res.status(400).json({
                message: "Invalid education level."
            });
        }

        const { randomUUID } = require("crypto");
        const educationId = randomUUID();

        await pool.execute(
            `INSERT INTO user_education
       (id, user_id, level_id, course_name, institute, year_passed)
       VALUES (?, ?, ?, ?, ?, ?)`,
            [
                educationId,
                req.user.id,
                levelId,
                course_name?.trim() || null,
                institute.trim(),
                year
            ]
        );

        res.status(201).json({
            message: "Education details saved successfully!",
            education: {
                id: educationId,
                level_id: levelId,
                course_name: course_name?.trim() || null,
                institute: institute.trim(),
                year_passed: year
            }
        });

    } catch (error) {
        console.error("Add education error:", error);
        res.status(500).json({
            message: "Unable to save education details."
        });
    }
};

module.exports = {
    getCandidateDashboard,
    getEducationLevels,
    getCandidateEducation,
    addEducation
};
