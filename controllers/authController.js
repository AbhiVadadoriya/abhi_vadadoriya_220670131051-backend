const User = require('../models/User');
const { validateRegister, validateLogin } = require('../utils/validators');
const { generateToken, generateRefreshToken } = require('../utils/tokenUtils');

// Register User
exports.register = async (req, res, next) => {
    try {
        const { error, value } = validateRegister(req.body);
        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message,
            });
        }

        const { firstName, lastName, email, password } = value;

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Email already registered',
            });
        }

        // Create new user
        const user = new User({
            firstName,
            lastName,
            email,
            password,
            role: 'customer',
        });

        await user.save();

        const token = generateToken(user._id, user.email, user.role);
        const refreshToken = generateRefreshToken(user._id, user.email, user.role);

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: {
                user: user.toJSON(),
                token,
                refreshToken,
            },
        });
    } catch (error) {
        next(error);
    }
};

// Login User
exports.login = async (req, res, next) => {
    try {
        const { error, value } = validateLogin(req.body);
        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message,
            });
        }

        const { email, password } = value;

        // Find user with password field selected
        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials',
            });
        }

        // Compare passwords
        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials',
            });
        }

        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: 'Account is inactive',
            });
        }

        const token = generateToken(user._id, user.email, user.role);
        const refreshToken = generateRefreshToken(user._id, user.email, user.role);

        res.json({
            success: true,
            message: 'Login successful',
            data: {
                user: user.toJSON(),
                token,
                refreshToken,
            },
        });
    } catch (error) {
        next(error);
    }
};

// Get Current User
exports.getCurrentUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found',
            });
        }

        res.json({
            success: true,
            data: user,
        });
    } catch (error) {
        next(error);
    }
};

// Update User Profile
exports.updateProfile = async (req, res, next) => {
    try {
        const { firstName, lastName, phone, address } = req.body;

        const user = await User.findByIdAndUpdate(
            req.user.id,
            {
                firstName: firstName || undefined,
                lastName: lastName || undefined,
                phone: phone || undefined,
                address: address || undefined,
            },
            { new: true, runValidators: true }
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found',
            });
        }

        res.json({
            success: true,
            message: 'Profile updated successfully',
            data: user,
        });
    } catch (error) {
        next(error);
    }
};

// Get All Users (Admin Only)
exports.getAllUsers = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const pageSize = parseInt(req.query.pageSize) || 10;
        const skip = (page - 1) * pageSize;

        const users = await User.find()
            .skip(skip)
            .limit(pageSize)
            .sort({ createdAt: -1 });

        const totalUsers = await User.countDocuments();

        res.json({
            success: true,
            data: users,
            pagination: {
                currentPage: page,
                pageSize: pageSize,
                totalUsers: totalUsers,
                totalPages: Math.ceil(totalUsers / pageSize),
            },
        });
    } catch (error) {
        next(error);
    }
};
