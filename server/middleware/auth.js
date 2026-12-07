import jwt from "jsonwebtoken";

const auth = (req, res, next) => {
    // Check for authorization header or auth token
    const token = req.headers.authorization;

    if (!token) {
        return res.json({ success: false, message: "No token, authorization denied" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // Will contain {id, role} for users, or {email} for admin
        next();
    } catch (error) {
        res.json({ success: false, message: "Invalid token" });
    }
}

export default auth;