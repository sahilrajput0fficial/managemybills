import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { logout, resendVerification } from '../../../store/slices/authSlice';
import { useNavigate } from 'react-router-dom';
import { Mail, ArrowLeft, RefreshCcw, CheckCircle2 } from 'lucide-react';

const VerifyEmail = () => {
    const { user } = useSelector(state => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState(null);

    const handleResend = async () => {
        setSending(true);
        setError(null);
        try {
            await dispatch(resendVerification(user.email)).unwrap();
            setSent(true);
            setTimeout(() => setSent(false), 5000);
        } catch (err) {
            setError(err.message || 'Failed to resend verification email');
        } finally {
            setSending(false);
        }
    };

    const handleBackToLogin = async () => {
        await dispatch(logout()).unwrap();
        navigate('/login', { replace: true });
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6 dark:bg-slate-950 transition-colors duration-300">
            <div className="w-full max-w-md animate-in fade-in zoom-in duration-500">
                <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
                    <div className="bg-primary/5 p-8 text-center dark:bg-primary/10">
                        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-white shadow-lg dark:bg-slate-800">
                            <Mail className="h-10 w-10 text-primary" />
                        </div>
                        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                            Check your email
                        </h1>
                        <p className="mt-3 text-slate-500 dark:text-slate-400">
                            We've sent a verification link to <br />
                            <span className="font-semibold text-slate-900 dark:text-slate-200">
                                {user?.email}
                            </span>
                        </p>
                    </div>

                    <div className="p-8">
                        <div className="space-y-4">
                            <button
                                onClick={handleResend}
                                disabled={sending || sent}
                                className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-slate-900 px-6 py-3.5 text-sm font-bold text-white transition-all hover:bg-slate-800 disabled:opacity-70 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
                            >
                                {sent ? (
                                    <>
                                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                                        <span>Email Sent!</span>
                                    </>
                                ) : (
                                    <>
                                        <RefreshCcw className={`h-4 w-4 ${sending ? 'animate-spin' : 'group-hover:rotate-12 transition-transform'}`} />
                                        <span>{sending ? 'Sending...' : 'Resend Verification Email'}</span>
                                    </>
                                )}
                            </button>

                            <button
                                onClick={handleBackToLogin}
                                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800/50"
                            >
                                <ArrowLeft className="h-4 w-4" />
                                <span>Back to Login</span>
                            </button>
                        </div>

                        {error && (
                            <div className="mt-6 animate-in slide-in-from-top-2 rounded-xl bg-red-50 p-4 text-center text-sm font-medium text-red-600 dark:bg-red-900/20 dark:text-red-400">
                                {error}
                            </div>
                        )}

                        <div className="mt-8 border-t border-slate-100 pt-8 text-center text-xs text-slate-400 dark:border-slate-800">
                            <p>
                                Can't find the email? Check your spam folder or try resending.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VerifyEmail;



