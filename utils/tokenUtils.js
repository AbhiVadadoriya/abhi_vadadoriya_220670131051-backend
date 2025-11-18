const jwt = require('jsonwebtoken');

const generateToken = (userId, email, role, expiresIn = process.env.JWT_EXPIRE) => {
    return jwt.sign(
        {
            id: userId,
            email: email,
            role: role,
        },
        process.env.JWT_SECRET,
        { expiresIn: expiresIn }
    );
};

const generateRefreshToken = (userId, email, role) => {
    return jwt.sign(
        {
            id: userId,
            email: email,
            role: role,
        },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: process.env.JWT_REFRESH_EXPIRE }
    );
};

const verifyToken = (token) => {
    try {
        return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        return null;
    }
};

module.exports = {
    generateToken,
    generateRefreshToken,
    verifyToken,
};
