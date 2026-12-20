const express = require("express");

const {
    getUsers,
    updateUserRole,
    deleteUser
} = require("../controllers/adminController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

// Every admin route requires a valid login AND the admin role.
router.use(protect, authorizeRoles("admin"));

// List all users
router.get("/users", getUsers);

// Change a user's role
router.patch("/users/:id/role", updateUserRole);

// Delete a user and their applications
router.delete("/users/:id", deleteUser);

module.exports = router;