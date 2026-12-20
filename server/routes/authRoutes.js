
const express = require("express");
const { body } = require("express-validator");

const {
    registerUser,
    loginUser
} = require("../controllers/authController");

const router = express.Router();

// Registration
router.post(
    "/register",
    [
        body("name")
            .trim()
            .isLength({ min: 2, max: 50 })
            .withMessage("Name must be between 2 and 50 characters"),

        body("email")
            .trim()
            .isEmail()
            .withMessage("Enter a valid email"),

        body("password")
            .isLength({ min: 8 })
            .withMessage("Password must contain at least 8 characters")
    ],
    registerUser
);

// Login
router.post(
    "/login",
    [
        body("email")
            .trim()
            .isEmail()
            .withMessage("Enter a valid email"),

        body("password")
            .notEmpty()
            .withMessage("Password is required")
    ],
    loginUser
);

module.exports = router;
