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
        const { id, email ,name} = req.user;

        // Sync user with local database (Upsert)
        // We use the ID from Supabase (sub) as our local ID
        // Supabase handles passwords, so provide a dummy hash for local DB constraints
        const syncResult = await pool.query(
            `INSERT INTO users (id, name, email, password_hash)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (email) DO UPDATE 
             SET id = EXCLUDED.id, name = EXCLUDED.name, updated_at = NOW()
             RETURNING id, name, email, avatar_url, created_at, updated_at, plan, subscription_status`,
            [id, name , email.toLowerCase(), 'managed_by_supabase']
        );

        let user = syncResult.rows[0];
        const onboardingStatus = await pool.query(
            `SELECT
               EXISTS(SELECT 1 from public.parties where created_by = $1 and type='Customer' ) as "isPartyAdded",
               EXISTS(SELECT 1 from public.accounts where created_by = $1) as "isAccountsAdded",
               EXISTS(SELECT 1 from public.items where created_by = $1) as "isItemsAdded"`,
            [id]
        )
        const onboardingResult = onboardingStatus.rows[0];
       

        user = {...user,...onboardingResult }
        console.log(user)


        res.status(200).json({
            success: true,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                avatarUrl: user.avatar_url || null,
                emailVerified: !!req.user.email_confirmed_at,
                createdAt: user.created_at,
                updatedAt: user.updated_at,
                plan: user.plan,
                subscriptionStatus: user.subscription_status,
                isPartyAdded: user.isPartyAdded,
                isAccountsAdded: user.isAccountsAdded,
                isItemsAdded: user.isItemsAdded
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

        // Sync with local database at supabase and return enriched user (same shape as getMe).
        // Without this, user.plan is undefined in Redux until the next page refresh,
        // causing SubscriptionGuard to treat every user as FREE immediately after login.
        const syncResult = await pool.query(
            `INSERT INTO users (id, name, email, password_hash)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (email) DO UPDATE
             SET id = EXCLUDED.id, name = EXCLUDED.name, updated_at = NOW()
             RETURNING id, name, email, avatar_url, created_at, updated_at, plan, subscription_status`,
            [data.user.id, data.user.email.split('@')[0], data.user.email.toLowerCase(), 'managed_by_supabase']
        );

        

        let localUser = syncResult.rows[0];
        


        res.status(200).json({
            success: true,
            user: {
                id: localUser.id,
                name: localUser.name,
                email: localUser.email,
                avatarUrl: localUser.avatar_url || null,
                emailVerified: !!data.user.email_confirmed_at,
                createdAt: localUser.created_at,
                updatedAt: localUser.updated_at,
                plan: localUser.plan,
                subscriptionStatus: localUser.subscription_status,
            },
            message: "Login successful",
        });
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

/**
 * PUT /api/v1/auth/profile-image
 * Body: { avatarUrl: string }
 * Saves the uploaded avatar URL to the users table.
 */
export const updateProfileImage = async (req, res, next) => {
    try {
        const { id } = req.user;
        const { avatarUrl } = req.body;

        if (!avatarUrl || typeof avatarUrl !== 'string') {
            return res.status(400).json({ message: 'avatarUrl is required.' });
        }

        // Ensure the avatar_url column exists (idempotent migration)
        await pool.query(
            `ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT`
        ).catch(() => {}); // Silently ignore if already exists or no permission

        const result = await pool.query(
            `UPDATE users SET avatar_url = $1, updated_at = NOW()
             WHERE id = $2
             RETURNING id, name, email, avatar_url, updated_at`,
            [avatarUrl, id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({ message: 'User not found.' });
        }

        const updated = result.rows[0];
        res.status(200).json({
            success: true,
            message: 'Profile image updated successfully.',
            user: {
                id: updated.id,
                name: updated.name,
                email: updated.email,
                avatarUrl: updated.avatar_url,
                updatedAt: updated.updated_at,
            },
        });
    } catch (error) {
        next(error);
    }
};
