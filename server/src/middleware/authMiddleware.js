const jwt = require("jsonwebtoken");

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({
            message: "Authentication token required."
        });
    }

    const [scheme, token] = authHeader.trim().split(/\s+/);

    if (scheme.toLowerCase() !== "bearer" || !token) {
        return res.status(401).json({
            message: "Invalid authorization format."
        });
    }

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        if (!decoded.id || !decoded.role) {
            return res.status(401).json({
                message: "Invalid authentication token."
            });
        }

        req.user = {
            id: decoded.id,
            role: decoded.role
        };

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token."
        });
    }

    next();
};

module.exports = {
    authenticateToken
};