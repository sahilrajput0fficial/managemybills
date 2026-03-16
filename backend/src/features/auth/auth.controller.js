import pool from "../../config/db.js";

// GET /api/v1/auth/me
// This endpoint now acts as a sync point. 
// When the frontend calls this with a Supabase JWT, we ensure the user exists locally.
export const getMe = async (req, res, next) => {
    try {
        const { id, email } = req.user;

        // Sync user with local database (Upsert)
        // We use the ID from Supabase (sub) as our local ID
        const syncResult = await pool.query(
            `INSERT INTO users (id, name, email)
             VALUES ($1, $2, $3)
             ON CONFLICT (email) DO UPDATE 
             SET id = EXCLUDED.id, name = EXCLUDED.name, updated_at = NOW()
             RETURNING id, name, email, created_at, updated_at`,
            [id, email.split('@')[0], email.toLowerCase()]
        );

        const user = syncResult.rows[0];

        res.status(200).json({
            success: true,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                createdAt: user.created_at,
                updatedAt: user.updated_at,
            },
        });
    } catch (error) {
        next(error);
    }
};

// Deprecated: Login/Signup are now handled by Supabase on the frontend
export const signup = (req, res) => {
    res.status(410).json({ message: "Endpoint gone. Use Supabase on the frontend." });
};

export const login = (req, res) => {
    res.status(410).json({ message: "Endpoint gone. Use Supabase on the frontend." });
};

export const updatePassword = (req, res) => {
    res.status(410).json({ message: "Endpoint gone. Use Supabase to update passwords." });
};
