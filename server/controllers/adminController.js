const mongoose = require("mongoose");
const User = require("../models/User");
const Application = require("../models/Application");

const ROLES = ["user", "admin"];

// GET /api/admin/users  -> every user, with how many applications each has
const getUsers = async (req, res) => {
    try {
        // password has select:false in the model, so it is never returned
        const users = await User.find().sort({ createdAt: -1 }).lean();

        const counts = await Application.aggregate([
            { $group: { _id: "$user", count: { $sum: 1 } } }
        ]);
        const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

        const result = users.map((u) => ({
            _id: u._id,
            name: u.name,
            email: u.email,
            role: u.role,
            createdAt: u.createdAt,
            applicationCount: countMap.get(String(u._id)) || 0
        }));

        return res.status(200).json({
            success: true,
            count: result.length,
            users: result
        });
    } catch (error) {
        console.error("Admin get users:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch users"
        });
    }
};

// PATCH /api/admin/users/:id/role  body: { role: "user" | "admin" }
const updateUserRole = async (req, res) => {
    try {
        const { id } = req.params;
        const { role } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        if (!ROLES.includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Role must be either user or admin"
            });
        }

        // Stops an admin from locking themselves out
        if (String(req.user._id) === String(id)) {
            return res.status(400).json({
                success: false,
                message: "You cannot change your own role"
            });
        }

        const user = await User.findByIdAndUpdate(
            id,
            { role },
            { new: true, runValidators: true }
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: `${user.name} is now ${role === "admin" ? "an administrator" : "a regular user"}`,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.error("Admin update role:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to update user role"
        });
    }
};

// DELETE /api/admin/users/:id  -> deletes the user and all of their applications
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        if (String(req.user._id) === String(id)) {
            return res.status(400).json({
                success: false,
                message: "You cannot delete your own account"
            });
        }

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (user.role === "admin") {
            return res.status(400).json({
                success: false,
                message: "Change this administrator to a regular user before deleting the account"
            });
        }

        const removed = await Application.deleteMany({ user: user._id });
        await user.deleteOne();

        return res.status(200).json({
            success: true,
            message: "User deleted successfully",
            deletedApplications: removed.deletedCount
        });
    } catch (error) {
        console.error("Admin delete user:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to delete user"
        });
    }
};

module.exports = {
    getUsers,
    updateUserRole,
    deleteUser
};