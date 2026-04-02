import React from 'react';
import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Loader from './ui/Loader';

const ProtectedRoute = ({ children }) => {
    const { user, loading, isEmailVerified } = useSelector(state => state.auth);
    const location = useLocation();

    if (loading) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-background-light dark:bg-background-dark">
                <Loader text="Authenticating..." />
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // Redirect unverified users to verify-email
    if (!isEmailVerified && location.pathname !== '/verify-email') {
        return <Navigate to="/verify-email" replace />;
    }

    // Redirect verified users away from verify-email to dashboard
    if (isEmailVerified && location.pathname === '/verify-email') {
        return <Navigate to="/" replace />;
    }

    return children || <Outlet />;
};

export default ProtectedRoute;
