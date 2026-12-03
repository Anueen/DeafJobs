const express = require("express");
const router = express.Router();

const {
    authenticateToken
} = require("../middleware/authMiddleware");

const {
    getCandidateDashboard,
    getEducationLevels,
    getCandidateEducation,
    addEducation
} = require("../controllers/candidateController");

router.get(
    "/dashboard",
    authenticateToken,
    getCandidateDashboard
);

router.get(
    "/education-levels",
    authenticateToken,
    getEducationLevels
);

router.get(
    "/education",
    authenticateToken,
    getCandidateEducation
);

router.post(
    "/education",
    authenticateToken,
    addEducation
);

module.exports = router;