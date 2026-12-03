
const pool = require("../config/db");

// GET ONBOARDING STATUS
const getOnboardingProgress = async (req, res) => {
    try {
        const [rows] = await pool.execute(
            `SELECT
                current_step,
                total_steps,
                skipped_steps,
                started_at,
                completed_at
             FROM onboarding_progress
             WHERE user_id = ?
             LIMIT 1`,
            [req.user.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: "Onboarding progress not found."
            });
        }

        return res.json({
            message: "Onboarding progress loaded!",
            progress: rows[0]
        });

    } catch (error) {
        console.error("Onboarding error:", error);

        return res.status(500).json({
            message: "Unable to load onboarding progress."
        });
    }
};

// START ONBOARDING
const startOnboarding = async (req, res) => {
    try {
        const [result] = await pool.execute(
            `UPDATE onboarding_progress
             SET started_at = COALESCE(started_at, NOW())
             WHERE user_id = ?
             AND completed_at IS NULL`,
            [req.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(409).json({
                message: "Onboarding is unavailable or already completed."
            });
        }

        return res.json({
            message: "Profile onboarding started!"
        });

    } catch (error) {
        console.error("Start onboarding error:", error);

        return res.status(500).json({
            message: "Unable to start onboarding."
        });
    }
};

// STEP 1: SAVE HIGHEST EDUCATION LEVEL
const saveEducationStep = async (req, res) => {
    const { level_id, skip = false } = req.body || {};

    if (
        typeof skip !== "boolean" ||
        (!skip && (
            !Number.isInteger(level_id) ||
            level_id <= 0
        ))
    ) {
        return res.status(400).json({
            message: "Please select a valid education level."
        });
    }

    let connection;

    try {
        connection = await pool.getConnection();
        await connection.beginTransaction();

        const [rows] = await connection.execute(
            `SELECT current_step, skipped_steps,
                    started_at, completed_at
             FROM onboarding_progress
             WHERE user_id = ?
             FOR UPDATE`,
            [req.user.id]
        );

        if (
            rows.length === 0 ||
            rows[0].completed_at ||
            !rows[0].started_at ||
            rows[0].current_step !== 1
        ) {
            await connection.rollback();

            return res.status(409).json({
                message: "This onboarding step is unavailable."
            });
        }

        if (!skip) {
            const [levels] = await connection.execute(
                `SELECT id FROM education_levels
                 WHERE id = ?`,
                [level_id]
            );

            if (levels.length === 0) {
                await connection.rollback();

                return res.status(400).json({
                    message: "Invalid education level."
                });
            }
        }

        await connection.execute(
            `INSERT INTO candidate_profiles
                (user_id, highest_education_level_id)
             VALUES (?, ?)
             ON DUPLICATE KEY UPDATE
                highest_education_level_id = ?`,
            [
                req.user.id,
                skip ? null : level_id,
                skip ? null : level_id
            ]
        );

        let skippedSteps = rows[0].skipped_steps;

        if (typeof skippedSteps === "string") {
            skippedSteps = JSON.parse(skippedSteps);
        }

        if (!Array.isArray(skippedSteps)) {
            skippedSteps = [];
        }

        skippedSteps = skippedSteps.filter(
            step => step !== 1
        );

        if (skip) {
            skippedSteps.push(1);
        }

        await connection.execute(
            `UPDATE onboarding_progress
             SET current_step = 2,
                 skipped_steps = ?
             WHERE user_id = ?`,
            [
                JSON.stringify(skippedSteps),
                req.user.id
            ]
        );

        await connection.commit();

        return res.json({
            message: skip
                ? "Education step skipped."
                : "Education saved successfully!",
            current_step: 2,
            total_steps: 6
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error("Education onboarding error:", error);

        return res.status(500).json({
            message: "Unable to save education."
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};

const saveSkillsStep = async (req, res) => {
    const { skills = [], skip = false } = req.body || {};

    if (typeof skip !== "boolean") {
        return res.status(400).json({
            message: "Invalid skip value."
        });
    }

    if (
        !Array.isArray(skills) ||
        skills.length > 10 ||
        skills.some(
            skill =>
                typeof skill !== "string" ||
                !skill.trim() ||
                skill.trim().length > 50
        )
    ) {
        return res.status(400).json({
            message: "Please select up to 10 valid skills."
        });
    }

    const uniqueSkills = new Map();

    for (const skill of skills) {
        const clean = skill.trim();
        uniqueSkills.set(clean.toLowerCase(), clean);
    }

    const cleanSkills = skip
        ? []
        : [...uniqueSkills.values()];

    if (!skip && cleanSkills.length === 0) {
        return res.status(400).json({
            message: "Please select at least one skill."
        });
    }

    let connection;

    try {
        connection = await pool.getConnection();
        await connection.beginTransaction();

        const [rows] = await connection.execute(
            `SELECT current_step, skipped_steps,
              started_at, completed_at
       FROM onboarding_progress
       WHERE user_id = ?
       FOR UPDATE`,
            [req.user.id]
        );

        if (
            rows.length === 0 ||
            !rows[0].started_at ||
            rows[0].completed_at ||
            rows[0].current_step !== 2
        ) {
            await connection.rollback();

            return res.status(409).json({
                message: "This onboarding step is unavailable."
            });
        }

        // Save skills to candidate profile
        await connection.execute(
            `INSERT INTO candidate_profiles
       (user_id, skills)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE skills = ?`,
            [
                req.user.id,
                JSON.stringify(cleanSkills),
                JSON.stringify(cleanSkills)
            ]
        );

        // Update skipped steps
        let skippedSteps = rows[0].skipped_steps;

        if (typeof skippedSteps === "string") {
            skippedSteps = JSON.parse(skippedSteps);
        }

        if (!Array.isArray(skippedSteps)) {
            skippedSteps = [];
        }

        skippedSteps = skippedSteps.filter(
            step => step !== 2
        );

        if (skip) {
            skippedSteps.push(2);
        }

        // Advance to Work Experience
        await connection.execute(
            `UPDATE onboarding_progress
       SET current_step = 3,
           skipped_steps = ?
       WHERE user_id = ?`,
            [
                JSON.stringify(skippedSteps),
                req.user.id
            ]
        );

        await connection.commit();

        return res.json({
            message: skip
                ? "Skills step skipped."
                : "Skills saved successfully!",
            skills: cleanSkills,
            current_step: 3,
            total_steps: 6
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error("Skills onboarding error:", error);

        return res.status(500).json({
            message: "Unable to save skills."
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};

const saveExperienceStep = async (req, res) => {
  const {
    experience_band,
    skip = false
  } = req.body || {};

  const allowedExperience = [
    "fresher",
    "less_than_1",
    "1_to_3",
    "3_to_5",
    "5_plus"
  ];

  if (typeof skip !== "boolean") {
    return res.status(400).json({
      message: "Invalid skip value."
    });
  }

  if (
    !skip &&
    !allowedExperience.includes(experience_band)
  ) {
    return res.status(400).json({
      message: "Please select a valid experience level."
    });
  }

  const experience = skip ? null : experience_band;

  let connection;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [rows] = await connection.execute(
      `SELECT current_step, skipped_steps,
              started_at, completed_at
       FROM onboarding_progress
       WHERE user_id = ?
       FOR UPDATE`,
      [req.user.id]
    );

    if (
      rows.length === 0 ||
      !rows[0].started_at ||
      rows[0].completed_at ||
      rows[0].current_step !== 3
    ) {
      await connection.rollback();

      return res.status(409).json({
        message: "This onboarding step is unavailable."
      });
    }

    // Save work experience
    await connection.execute(
      `INSERT INTO candidate_profiles
       (user_id, experience_band)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE experience_band = ?`,
      [
        req.user.id,
        experience,
        experience
      ]
    );

    // Manage skipped steps
    let skippedSteps = rows[0].skipped_steps;

    if (typeof skippedSteps === "string") {
      skippedSteps = JSON.parse(skippedSteps);
    }

    if (!Array.isArray(skippedSteps)) {
      skippedSteps = [];
    }

    skippedSteps = skippedSteps.filter(
      step => step !== 3
    );

    if (skip) {
      skippedSteps.push(3);
    }

    // Advance to Job Preferences
    await connection.execute(
      `UPDATE onboarding_progress
       SET current_step = 4,
           skipped_steps = ?
       WHERE user_id = ?`,
      [
        JSON.stringify(skippedSteps),
        req.user.id
      ]
    );

    await connection.commit();

    return res.json({
      message: skip
        ? "Experience step skipped."
        : "Work experience saved successfully!",
      experience_band: experience,
      current_step: 4,
      total_steps: 6
    });

  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error(
      "Experience onboarding error:",
      error
    );

    return res.status(500).json({
      message: "Unable to save work experience."
    });

  } finally {
    if (connection) {
      connection.release();
    }
  }
};

const saveJobPreferencesStep = async (req, res) => {
  const {
    job_types = [],
    work_modes = [],
    skip = false
  } = req.body || {};

  const allowedJobTypes = [
    "full_time",
    "part_time",
    "internship",
    "freelance",
    "contract"
  ];

  const allowedWorkModes = [
    "on_site",
    "remote",
    "hybrid"
  ];

  if (typeof skip !== "boolean") {
    return res.status(400).json({
      message: "Invalid skip value."
    });
  }

  if (
    !Array.isArray(job_types) ||
    job_types.length > allowedJobTypes.length ||
    job_types.some(
      item => !allowedJobTypes.includes(item)
    )
  ) {
    return res.status(400).json({
      message: "Invalid job type selection."
    });
  }

  if (
    !Array.isArray(work_modes) ||
    work_modes.length > allowedWorkModes.length ||
    work_modes.some(
      item => !allowedWorkModes.includes(item)
    )
  ) {
    return res.status(400).json({
      message: "Invalid work mode selection."
    });
  }

  const cleanJobTypes = skip
    ? []
    : [...new Set(job_types)];

  const cleanWorkModes = skip
    ? []
    : [...new Set(work_modes)];

  if (
    !skip &&
    (
      cleanJobTypes.length === 0 ||
      cleanWorkModes.length === 0
    )
  ) {
    return res.status(400).json({
      message:
        "Please select at least one job type and work mode."
    });
  }

  const remoteOnly =
    cleanWorkModes.length === 1 &&
    cleanWorkModes[0] === "remote";

  let connection;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [rows] = await connection.execute(
      `SELECT current_step, skipped_steps,
              started_at, completed_at
       FROM onboarding_progress
       WHERE user_id = ?
       FOR UPDATE`,
      [req.user.id]
    );

    if (
      rows.length === 0 ||
      !rows[0].started_at ||
      rows[0].completed_at ||
      rows[0].current_step !== 4
    ) {
      await connection.rollback();

      return res.status(409).json({
        message: "This onboarding step is unavailable."
      });
    }

    // Save candidate job preferences
    await connection.execute(
      `INSERT INTO candidate_profiles
       (
         user_id,
         job_types,
         work_modes,
         remote_only
       )
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         job_types = ?,
         work_modes = ?,
         remote_only = ?`,
      [
        req.user.id,
        JSON.stringify(cleanJobTypes),
        JSON.stringify(cleanWorkModes),
        remoteOnly,
        JSON.stringify(cleanJobTypes),
        JSON.stringify(cleanWorkModes),
        remoteOnly
      ]
    );

    // Update skipped steps
    let skippedSteps = rows[0].skipped_steps;

    if (typeof skippedSteps === "string") {
      skippedSteps = JSON.parse(skippedSteps);
    }

    if (!Array.isArray(skippedSteps)) {
      skippedSteps = [];
    }

    skippedSteps = skippedSteps.filter(
      step => step !== 4
    );

    if (skip) {
      skippedSteps.push(4);
    }

    // Advance to Preferred Locations
    await connection.execute(
      `UPDATE onboarding_progress
       SET current_step = 5,
           skipped_steps = ?
       WHERE user_id = ?`,
      [
        JSON.stringify(skippedSteps),
        req.user.id
      ]
    );

    await connection.commit();

    return res.json({
      message: skip
        ? "Job preferences skipped."
        : "Job preferences saved successfully!",
      job_types: cleanJobTypes,
      work_modes: cleanWorkModes,
      remote_only: remoteOnly,
      current_step: 5,
      total_steps: 6
    });

  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error(
      "Job preferences onboarding error:",
      error
    );

    return res.status(500).json({
      message: "Unable to save job preferences."
    });

  } finally {
    if (connection) {
      connection.release();
    }
  }
};

const saveLocationsStep = async (req, res) => {
  const {
    preferred_locations = [],
    open_to_relocate = false,
    skip = false
  } = req.body || {};

  if (
    typeof skip !== "boolean" ||
    typeof open_to_relocate !== "boolean"
  ) {
    return res.status(400).json({
      message: "Invalid location preferences."
    });
  }

  if (
    !Array.isArray(preferred_locations) ||
    preferred_locations.length > 3
  ) {
    return res.status(400).json({
      message: "Please select up to 3 locations."
    });
  }

  const uniqueLocations = new Map();

  for (const location of preferred_locations) {
    if (
      !location ||
      typeof location.city !== "string" ||
      typeof location.state !== "string" ||
      !location.city.trim() ||
      !location.state.trim() ||
      location.city.trim().length > 100 ||
      location.state.trim().length > 100
    ) {
      return res.status(400).json({
        message: "Invalid city or state."
      });
    }

    const city = location.city.trim();
    const state = location.state.trim();

    const key =
      `${city.toLowerCase()}|${state.toLowerCase()}`;

    uniqueLocations.set(key, {
      city,
      state
    });
  }

  const cleanLocations = skip
    ? []
    : [...uniqueLocations.values()];

  const relocate = skip
    ? false
    : open_to_relocate;

  if (!skip && cleanLocations.length === 0) {
    return res.status(400).json({
      message: "Please select at least one location."
    });
  }

  let connection;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [rows] = await connection.execute(
      `SELECT current_step, skipped_steps,
              started_at, completed_at
       FROM onboarding_progress
       WHERE user_id = ?
       FOR UPDATE`,
      [req.user.id]
    );

    if (
      rows.length === 0 ||
      !rows[0].started_at ||
      rows[0].completed_at ||
      rows[0].current_step !== 5
    ) {
      await connection.rollback();

      return res.status(409).json({
        message: "This onboarding step is unavailable."
      });
    }

    // Save preferred locations
    await connection.execute(
      `INSERT INTO candidate_profiles
       (
         user_id,
         preferred_locations,
         open_to_relocate
       )
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE
         preferred_locations = ?,
         open_to_relocate = ?`,
      [
        req.user.id,
        JSON.stringify(cleanLocations),
        relocate,
        JSON.stringify(cleanLocations),
        relocate
      ]
    );

    // Update skipped steps
    let skippedSteps = rows[0].skipped_steps;

    if (typeof skippedSteps === "string") {
      skippedSteps = JSON.parse(skippedSteps);
    }

    if (!Array.isArray(skippedSteps)) {
      skippedSteps = [];
    }

    skippedSteps = skippedSteps.filter(
      step => step !== 5
    );

    if (skip) {
      skippedSteps.push(5);
    }

    // Advance to Communication Preferences
    await connection.execute(
      `UPDATE onboarding_progress
       SET current_step = 6,
           skipped_steps = ?
       WHERE user_id = ?`,
      [
        JSON.stringify(skippedSteps),
        req.user.id
      ]
    );

    await connection.commit();

    return res.json({
      message: skip
        ? "Location preferences skipped."
        : "Preferred locations saved successfully!",
      preferred_locations: cleanLocations,
      open_to_relocate: relocate,
      current_step: 6,
      total_steps: 6
    });

  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error(
      "Location onboarding error:",
      error
    );

    return res.status(500).json({
      message: "Unable to save preferred locations."
    });

  } finally {
    if (connection) {
      connection.release();
    }
  }
};


const saveCommunicationStep = async (req, res) => {
  const {
    communication_preferences = [],
    skip = false
  } = req.body || {};

  const allowedPreferences = [
    "written_text",
    "isl",
    "interpreter_assisted"
  ];

  if (typeof skip !== "boolean") {
    return res.status(400).json({
      message: "Invalid skip value."
    });
  }

  if (
    !Array.isArray(communication_preferences) ||
    communication_preferences.length > 3 ||
    communication_preferences.some(
      item => !allowedPreferences.includes(item)
    )
  ) {
    return res.status(400).json({
      message: "Invalid communication preferences."
    });
  }

  const preferences = skip
    ? []
    : [...new Set(communication_preferences)];

  if (!skip && preferences.length === 0) {
    return res.status(400).json({
      message:
        "Select a communication preference or skip this step."
    });
  }

  let connection;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [rows] = await connection.execute(
      `SELECT current_step, total_steps,
              skipped_steps, started_at, completed_at
       FROM onboarding_progress
       WHERE user_id = ?
       FOR UPDATE`,
      [req.user.id]
    );

    if (rows.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        message: "Onboarding progress not found."
      });
    }

    const progress = rows[0];

    // Allow a safe retry if completion already succeeded.
    if (progress.completed_at) {
      await connection.commit();

      return res.json({
        message: "Profile is already completed.",
        completed: true,
        current_step: 6,
        total_steps: 6
      });
    }

    if (
      !progress.started_at ||
      progress.current_step !== 6 ||
      progress.total_steps !== 6
    ) {
      await connection.rollback();

      return res.status(409).json({
        message: "This onboarding step is unavailable."
      });
    }

    // Save communication preferences
    await connection.execute(
      `INSERT INTO candidate_profiles
       (user_id, communication_preferences)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE
         communication_preferences = ?`,
      [
        req.user.id,
        JSON.stringify(preferences),
        JSON.stringify(preferences)
      ]
    );

    // Update skipped steps
    let skippedSteps = progress.skipped_steps;

    if (typeof skippedSteps === "string") {
      skippedSteps = JSON.parse(skippedSteps);
    }

    if (!Array.isArray(skippedSteps)) {
      skippedSteps = [];
    }

    skippedSteps = skippedSteps.filter(
      step => step !== 6
    );

    if (skip) {
      skippedSteps.push(6);
    }

    // Mark onboarding as completed
    await connection.execute(
      `UPDATE onboarding_progress
       SET current_step = 6,
           total_steps = 6,
           skipped_steps = ?,
           completed_at = NOW()
       WHERE user_id = ?`,
      [
        JSON.stringify(skippedSteps),
        req.user.id
      ]
    );

    await connection.commit();

    return res.json({
      message: "Your profile is ready!",
      communication_preferences: preferences,
      completed: true,
      current_step: 6,
      total_steps: 6
    });

  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error(
      "Communication onboarding error:",
      error
    );

    return res.status(500).json({
      message: "Unable to complete your profile."
    });

  } finally {
    if (connection) {
      connection.release();
    }
  }
};
module.exports = {
  getOnboardingProgress,
  startOnboarding,
  saveEducationStep,
  saveSkillsStep,
  saveExperienceStep,
  saveJobPreferencesStep,
  saveLocationsStep,
  saveCommunicationStep
};