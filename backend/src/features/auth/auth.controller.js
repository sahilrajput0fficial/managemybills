import pool from "../../config/db.js";
import { createClient } from "@supabase/supabase-js";

// Initialize Supabase admin client or regular client on backend
// It requires SUPABASE_URL and SUPABASE_ANON_KEY (or SERVICE_ROLE_KEY)
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
const nodeEnv = process.env.NODE_ENV;
const supabase = createClient(supabaseUrl, supabaseKey);

const isProduction = nodeEnv === "production";

// Helper to set cookies
const setAuthCookies = (res, session) => {
    res.cookie("access_token", session.access_token, {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "None" : "Lax",
        maxAge: 6 * 60 * 60 * 1000,
    });
    // Optional: Refresh token
    if (session.refresh_token) {
        res.cookie("refresh_token", session.refresh_token, {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "None" : "Lax",
            maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
        });
    }
};

// GET /api/v1/auth/me
// This endpoint now acts as a sync point. 
// When the frontend calls this with a Supabase JWT (from cookie), we ensure the user exists locally.
export const getMe = async (req, res, next) => {
    try {
        const { id, email } = req.user;

        // Sync user with local database (Upsert)
        // We use the ID from Supabase (sub) as our local ID
        // Supabase handles passwords, so provide a dummy hash for local DB constraints
        const syncResult = await pool.query(
            `INSERT INTO users (id, name, email, password_hash)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (email) DO UPDATE 
             SET id = EXCLUDED.id, name = EXCLUDED.name, updated_at = NOW()
             RETURNING id, name, email, created_at, updated_at, plan, subscription_status`,
            [id, email.split('@')[0], email.toLowerCase(), 'managed_by_supabase']
        );

        const user = syncResult.rows[0];

        res.status(200).json({
            success: true,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                emailVerified: !!req.user.email_confirmed_at,
                createdAt: user.created_at,
                updatedAt: user.updated_at,
                plan: user.plan,
                subscriptionStatus: user.subscription_status
            },
        });
    } catch (error) {
        next(error);
    }
};

export const signup = async (req, res, next) => {
    try {
        const { email, password, name } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }

        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: { name },
            },
        });

        if (error) {
            return res.status(400).json({ message: error.message });
        }

        if (data.session) {
            setAuthCookies(res, data.session);
        }

        res.status(201).json({ success: true, user: data.user, message: "Signup successful" });
    } catch (error) {
        next(error);
    }
};

export const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }

        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            return res.status(401).json({ message: error.message });
        }

        setAuthCookies(res, data.session);

        res.status(200).json({ success: true, user: data.user, message: "Login successful" });
    } catch (error) {
        next(error);
    }
};

export const logout = (req, res) => {
    res.clearCookie("access_token", { httpOnly: true, secure: isProduction, sameSite: isProduction ? "None" : "Lax" });
    res.clearCookie("refresh_token", { httpOnly: true, secure: isProduction, sameSite: isProduction ? "None" : "Lax" });
    res.status(200).json({ success: true, message: "Logged out efficiently" });
};

export const resendVerification = async (req, res, next) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ message: "Email is required" });
        }

        const { error } = await supabase.auth.resend({
            type: 'signup',
            email: email,
        });

        if (error) {
            return res.status(400).json({ message: error.message });
        }
        res.status(200).json({ success: true, message: "Verification email resent" });
    } catch (error) {
        next(error);
    }
};

export const updatePassword = async (req, res, next) => {
    // Note: updating password with supabase usually requires being logged in with the client,
    // or using admin APIs. If we do it via backend as logged-in user, we can pass access_token
    // to supabase client.
    try {
        const { new_password } = req.body;
        const accessToken = req.cookies.access_token;
        if (!accessToken) {
            return res.status(401).json({ message: "Not authenticated" });
        }

        // Use the user's access token to authenticate the Supabase client request for this action
        const { data, error } = await supabase.auth.updateUser({ password: new_password }, {
            headers: { Authorization: `Bearer ${accessToken}` }
        });

        if (error) {
            return res.status(400).json({ message: error.message });
        }
        res.status(200).json({ success: true, message: "Password updated successfully" });

    } catch (error) {
        next(error);
    }
};
