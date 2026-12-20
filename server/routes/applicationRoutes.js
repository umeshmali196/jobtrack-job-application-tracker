
const express = require("express");

const {
    createApplication,
    getApplications,
    updateApplication,
    deleteApplication
} = require("../controllers/applicationController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// All application routes require login.
router.use(protect);

// Create application
router.post("/", createApplication);

// Get applications
router.get("/", getApplications);

// Update application
router.put("/:id", updateApplication);

// Delete application
router.delete("/:id", deleteApplication);

module.exports = router;
