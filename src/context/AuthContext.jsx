import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

const BACKEND_API = 'http://localhost:3000/api/v1/auth';

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isEmailVerified, setIsEmailVerified] = useState(false);

    // Sync user session with Supabase and Backend
    useEffect(() => {
        // Get initial session
        supabase.auth.getSession().then(({ data: { session } }) => {

            if (session) {
                setIsEmailVerified(session.user?.email_confirmed_at !== undefined);
                syncUserWithBackend(session);
            } else {
                setLoading(false);
            }
        });

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
            if (session) {
                console.log(session);
                setIsEmailVerified(session.user?.email_confirmed_at !== undefined);
                syncUserWithBackend(session);
            } else {
                setUser(null);
                setIsEmailVerified(false);
                setLoading(false);
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    const syncUserWithBackend = async (session) => {
        try {
            // Ensure backend knows about this user
            const res = await fetch(`${BACKEND_API}/me`, {
                headers: {
                    Authorization: `Bearer ${session.access_token}`
                },
            });

            if (res.ok) {
                const data = await res.json();
                setUser(data.user);
            } else {
                // If backend check fails (e.g. user not synced yet), we might still want to set local user from session
                setUser({
                    id: session.user.id,
                    email: session.user.email,
                    name: session.user.user_metadata?.name || session.user.email.split('@')[0],
                });
            }
        } catch (err) {
            console.error('Backend sync error:', err);
            // Fallback to supabase user
            setUser({
                id: session.user.id,
                email: session.user.email,
                name: session.user.user_metadata?.name,
            });
        } finally {
            setLoading(false);
        }
    };

    const login = useCallback(async (email, password) => {
        setError(null);
        const { data, error: authError } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (authError) {
            setError(authError.message);
            throw authError;
        }

        return data;
    }, []);

    const signup = useCallback(async (name, email, password) => {
        setError(null);
        const { data, error: authError } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: { name },
            },
        });

        if (authError) {
            setError(authError.message);
            throw authError;
        }

        return data;
    }, []);

    const resendVerification = useCallback(async (email) => {
        const { error: authError } = await supabase.auth.resend({
            type: 'signup',
            email: email,
        });
        if (authError) throw authError;
    }, []);

    const logout = useCallback(async () => {
        await supabase.auth.signOut();
        setUser(null);
        setIsEmailVerified(false);
        setError(null);
    }, []);

    const clearError = useCallback(() => {
        setError(null);
    }, []);

    return (
        <AuthContext.Provider value={{
            user,
            loading,
            error,
            isEmailVerified,
            login,
            signup,
            resendVerification,
            logout,
            clearError,
        }}>
            {children}
        </AuthContext.Provider>
    );
};
