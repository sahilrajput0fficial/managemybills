import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.SUPABASE_JWT_SECRET;

const authMiddleware = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            const error = new Error("Access denied. No token provided.");
            error.statusCode = 401;
            throw error;
        }

        const token = authHeader.split(" ")[1];
        
        if (!JWT_SECRET) {
            console.error("SUPABASE_JWT_SECRET is not defined in environment variables");
            const error = new Error("Server configuration error");
            error.statusCode = 500;
            throw error;
        }

        const decoded = jwt.verify(token, JWT_SECRET);

        // Supabase JWTs use 'sub' for user ID
        // and 'email' is in the top level payload
        req.user = {
            id: decoded.sub,
            email: decoded.email,
            // Supabase metadata can be accessed via decoded.user_metadata if needed
        };

        next();
    } catch (error) {
        if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
            const authError = new Error("Invalid or expired token");
            authError.statusCode = 401;
            return next(authError);
        }
        next(error);
    }
};

export default authMiddleware;
