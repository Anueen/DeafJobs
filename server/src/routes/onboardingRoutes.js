
const express = require("express");
const router = express.Router();

const {
  authenticateToken
} = require("../middleware/authMiddleware");

const {
  getOnboardingProgress,
  startOnboarding,
  saveEducationStep,
  saveSkillsStep,
  saveExperienceStep,
  saveJobPreferencesStep,
  saveLocationsStep,
  saveCommunicationStep
} = require("../controllers/onboardingController");

const candidateOnly = (req, res, next) => {
  if (!req.user || !req.user.id) {
    return res.status(401).json({
      message: "Authentication required."
    });
  }

  if (req.user.role !== "candidate") {
    return res.status(403).json({
      message: "Candidate account required."
    });
  }

  next();
};

router.use(authenticateToken, candidateOnly);

router.get("/progress", getOnboardingProgress);

router.post("/start", startOnboarding);

router.post("/education", saveEducationStep);

router.post("/skills", saveSkillsStep);

router.post("/experience", saveExperienceStep);

router.post(
  "/job-preferences",
  saveJobPreferencesStep
);

router.post(
  "/locations",
  saveLocationsStep
);

router.post(
  "/communication",
  saveCommunicationStep
);

module.exports = router;
