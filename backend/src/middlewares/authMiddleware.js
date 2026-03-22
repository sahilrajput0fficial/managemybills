import { createClient } from "@supabase/supabase-js";

// Initialize local supabase client for middleware
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

const authMiddleware = async (req, res, next) => {
    try {
        // Priority 1: HttpOnly Cookie (access_token)
        // Priority 2: Authorization header (Fallback)
        let token = req.cookies?.access_token;

        if (!token) {
            const authHeader = req.headers.authorization;
            if (authHeader && authHeader.startsWith("Bearer ")) {
                token = authHeader.split(" ")[1];
            }
        }

        if (!token) {
            const error = new Error("Access denied. No token provided (verify cookies are sent).");
            error.statusCode = 401;
            throw error;
        }

        // Use Supabase to verify the token
        let { data: { user }, error: authError } = await supabase.auth.getUser(token);

        if (authError || !user) {
            // If token verification fails, check for a refresh token
            const refreshToken = req.cookies?.refresh_token;

            if (refreshToken) {
                // Try to refresh the session
                const { data: refreshData, error: refreshError } = await supabase.auth.refreshSession({ refresh_token: refreshToken });

                if (!refreshError && refreshData?.session) {
                    // Update the user object
                    user = refreshData.session.user;

                    // Set new cookies
                    const isProduction = process.env.NODE_ENV === "production";
                    res.cookie("access_token", refreshData.session.access_token, {
                        httpOnly: true,
                        secure: isProduction,
                        sameSite: isProduction ? "None" : "Lax",
                        maxAge: 24 * 60 * 60 * 1000,
                    });

                    if (refreshData.session.refresh_token) {
                        res.cookie("refresh_token", refreshData.session.refresh_token, {
                            httpOnly: true,
                            secure: isProduction,
                            sameSite: isProduction ? "None" : "Lax",
                            maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
                        });
                    }
                } else {
                    const error = new Error("Invalid or expired token, and refresh failed");
                    error.statusCode = 401;
                    throw error;
                }
            } else {
                const error = new Error("Invalid or expired token");
                error.statusCode = 401;
                throw error;
            }
        }

        // Attach user info to request
        req.user = {
            id: user.id,
            email: user.email,
            email_confirmed_at: user.email_confirmed_at,
        };

        next();
    } catch (error) {
        if (!error.statusCode) {
            error.statusCode = 500;
        }
        next(error);
    }
};

export default authMiddleware;
