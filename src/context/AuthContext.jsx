import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import apiClient from '../api/apiClient';

const AuthContext = createContext(null);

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

    // Initial check to see if we have valid HttpOnly cookies
    useEffect(() => {
        checkUserSession();
    }, []);

    const checkUserSession = async () => {
        try {
            const res = await apiClient.get('/auth/me');
            if (res.data.success && res.data.user) {
                setUser(res.data.user);
                // Currently assuming email is verified if they can fetch /me and have a valid session
                // You can expand the backend /me to explicitly return `email_verified` if needed.
                setIsEmailVerified(true);
            } else {
                setUser(null);
                setIsEmailVerified(false);
            }
        } catch (err) {
            console.error('Session check failed:', err);
            setUser(null);
            setIsEmailVerified(false);
        } finally {
            setLoading(false);
        }
    };

    const login = useCallback(async (email, password) => {
        setError(null);
        try {
            const res = await apiClient.post('/auth/login', { email, password });
            if (res.data.success) {
                await checkUserSession(); // re-fetch user details
                return res.data;
            }
        } catch (err) {
            const message = err.response?.data?.message || err.message || 'Login failed';
            setError(message);
            throw new Error(message);
        }
    }, []);

    const signup = useCallback(async (name, email, password) => {
        setError(null);
        try {
            const res = await apiClient.post('/auth/signup', { name, email, password });
            if (res.data.success) {
                await checkUserSession();
                return res.data;
            }
        } catch (err) {
            const message = err.response?.data?.message || err.message || 'Signup failed';
            setError(message);
            throw new Error(message);
        }
    }, []);

    const resendVerification = useCallback(async (email) => {
        try {
            await apiClient.post('/auth/resend-verification', { email });
        } catch (err) {
            const message = err.response?.data?.message || err.message || 'Failed to resend';
            throw new Error(message);
        }
    }, []);

    const logout = useCallback(async () => {
        try {
            await apiClient.post('/auth/logout');
        } catch (err) {
            console.error('Logout error:', err);
        } finally {
            setUser(null);
            setIsEmailVerified(false);
            setError(null);
        }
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
