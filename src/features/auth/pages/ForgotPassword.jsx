import React, { useState } from 'react';
import { Link } from 'react-router-dom';

function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setIsSubmitting(true);

        // Simulated — in production this would call a real password reset endpoint
        try {
            await new Promise((resolve) => setTimeout(resolve, 1500));
            setSubmitted(true);
        } catch {
            setError('Something went wrong. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="w-full min-h-screen md:grid md:grid-cols-2 bg-background">
            <style>{`
                input[type="password"]::-ms-reveal,
                input[type="password"]::-ms-clear {
                    display: none;
                }
            `}</style>

            {/* Form Side */}
            <div className="flex h-screen items-center justify-center p-6 md:h-auto md:p-0 md:py-12">
                <div className="mx-auto grid w-[350px] gap-2">
                    {submitted ? (
                        <div className="flex flex-col gap-8">
                            <div className="flex flex-col items-center gap-2 text-center">
                                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-500/10 mb-2">
                                    <svg className="h-8 w-8 text-emerald-500" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                                    </svg>
                                </div>
                                <h1 className="text-2xl font-bold">Check your email</h1>
                                <p className="text-balance text-sm text-muted-foreground">
                                    We've sent a password reset link to <strong className="text-foreground">{email}</strong>. Please check your inbox and follow the instructions.
                                </p>
                            </div>
                            <Link
                                to="/login"
                                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 border border-input dark:border-input/50 bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 mt-2"
                            >
                                Back to Sign In
                            </Link>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} autoComplete="on" className="flex flex-col gap-8">
                            <div className="flex flex-col items-center gap-2 text-center">
                                <h1 className="text-2xl font-bold">Forgot your password?</h1>
                                <p className="text-balance text-sm text-muted-foreground">
                                    Enter the email address associated with your account and we'll send you a link to reset your password.
                                </p>
                            </div>
                            {error && <p className="text-sm text-red-500 text-center">{error}</p>}
                            <div className="grid gap-4">
                                <div className="grid gap-2">
                                    <label htmlFor="email" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                        Email
                                    </label>
                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        placeholder="m@example.com"
                                        required
                                        autoComplete="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="flex h-10 w-full rounded-lg border border-input dark:border-input/50 bg-background px-3 py-3 text-sm text-foreground shadow-sm shadow-black/5 transition-shadow placeholder:text-muted-foreground/70 focus-visible:bg-accent focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input dark:border-input/50 bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 mt-2"
                                >
                                    {isSubmitting ? 'Sending...' : 'Send Reset Link'}
                                </button>
                            </div>
                        </form>
                    )}
                    <div className="text-center text-sm mt-2">
                        Remember your password?{' '}
                        <Link to="/login" className="text-primary hover:text-primary/80 underline-offset-4 hover:underline pl-1">
                            Sign in
                        </Link>
                    </div>
                </div>
            </div>

            {/* Illustration Side */}
            <div
                className="hidden md:block relative bg-black bg-no-repeat bg-center bg-contain transition-all duration-500 ease-in-out"
                style={{ backgroundImage: `url(https://i.ibb.co/XrkdGrrv/original-ccdd6d6195fff2386a31b684b7abdd2e-removebg-preview.png)` }}
            >
                <div className="relative z-10 flex h-full flex-col items-center justify-end p-2 pb-6">
                    <blockquote className="space-y-2 text-white text-center text-foreground bg-background/20 backdrop-blur-sm p-4 rounded-xl mx-4">
                        <p className="text-lg font-medium">"Don't worry, we've got you covered."</p>
                        <cite className="block text-sm font-light text-muted-foreground not-italic">
                            — ManageMyBills
                        </cite>
                    </blockquote>
                </div>
            </div>
        </div>
    );
}

export default ForgotPassword;



