
const Application = require("../models/Application");
const mongoose = require("mongoose");

// CREATE APPLICATION
const createApplication = async (req, res) => {
    try {
        const {
            company,
            jobTitle,
            location,
            jobType,
            salary,
            jobLink,
            appliedDate,
            status,
            notes
        } = req.body;

        if (!company?.trim() || !jobTitle?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Company and job title are required"
            });
        }

        const application = await Application.create({
            user: req.user._id,
            company,
            jobTitle,
            location,
            jobType,
            salary,
            jobLink,
            appliedDate,
            status,
            notes
        });

        return res.status(201).json({
            success: true,
            message: "Application created successfully",
            application
        });

    } catch (error) {
        console.error("Create application:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to create application"
        });
    }
};

// GET APPLICATIONS
const getApplications = async (req, res) => {
    try {
        const filter = {};

        // Regular users see only their own applications.
        // Admins can see all applications.
        if (req.user.role !== "admin") {
            filter.user = req.user._id;
        }

        if (req.query.status) {
            filter.status = req.query.status;
        }

        if (req.query.search) {
            const search = req.query.search.trim();

            if (search) {
                const safeSearch = search.replace(
                    /[.*+?^${}()|[\]\\]/g,
                    "\\$&"
                );

                filter.$or = [
                    { company: { $regex: safeSearch, $options: "i" } },
                    { jobTitle: { $regex: safeSearch, $options: "i" } }
                ];
            }
        }

        const applications = await Application.find(filter)
            .populate("user", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: applications.length,
            applications
        });

    } catch (error) {
        console.error("Get applications:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch applications"
        });
    }
};

// UPDATE APPLICATION
const updateApplication = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application ID"
            });
        }

        const allowedFields = [
            "company",
            "jobTitle",
            "location",
            "jobType",
            "salary",
            "jobLink",
            "appliedDate",
            "status",
            "notes"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid update fields provided"
            });
        }

        const filter = { _id: id };

        if (req.user.role !== "admin") {
            filter.user = req.user._id;
        }

        const application = await Application.findOneAndUpdate(
            filter,
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        );

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Application updated successfully",
            application
        });

    } catch (error) {
        console.error("Update application:", error.message);

        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// DELETE APPLICATION
const deleteApplication = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application ID"
            });
        }

        const filter = { _id: id };

        if (req.user.role !== "admin") {
            filter.user = req.user._id;
        }

        const application = await Application.findOneAndDelete(filter);

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Application deleted successfully"
        });

    } catch (error) {
        console.error("Delete application:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to delete application"
        });
    }
};

module.exports = {
    createApplication,
    getApplications,
    updateApplication,
    deleteApplication
};
