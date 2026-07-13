import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

function Auth() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSignUp, setIsSignUp] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState(null);
    const [successMsg, setSuccessMsg] = useState(null);

    const [failedAttempts, setFailedAttempts] = useState(0);
    const [lockoutSeconds, setLockoutSeconds] = useState(0);
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        if (lockoutSeconds <= 0) return;

        const interval = setInterval(() => {
            setLockoutSeconds((prev) => prev - 1);
        }, 1000);

        return () => clearInterval(interval);
    }, [lockoutSeconds]);

    const handleAuth = async (e) => {
        e.preventDefault();
        
        if (lockoutSeconds > 0) {
            setErrorMsg(`Rate limit exceeded. Please wait ${lockoutSeconds} seconds.`);
            return;
        }

        setLoading(true);
        setErrorMsg(null);
        setSuccessMsg(null);

        if (!email.trim() || !password.trim()) {
            setErrorMsg('Please enter both email and password.');
            setLoading(false);
            return;
        }

        try {
            if (isSignUp) {
                const { error } = await supabase.auth.signUp({
                    email: email.trim(),
                    password: password,
                });
                if (error) throw error;
                setSuccessMsg('Registration successful! Please check your email for a confirmation link.');
                setFailedAttempts(0);
            } else {
                const { error } = await supabase.auth.signInWithPassword({
                    email: email.trim(),
                    password: password,
                });
                if (error) throw error;
                setFailedAttempts(0);
            }
        } catch (error) {
            setErrorMsg(error.message || 'An error occurred during authentication.');
            
            const nextFailed = failedAttempts + 1;
            setFailedAttempts(nextFailed);

            if (nextFailed >= 5) {
                setLockoutSeconds(30);
                setErrorMsg('Too many failed attempts. Authentication is locked for 30 seconds.');
                setFailedAttempts(0);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-page-inner">
                <div className="auth-left">
                    <div className="auth-brand">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="16 18 22 12 16 6"></polyline>
                            <polyline points="8 6 2 12 8 18"></polyline>
                        </svg>
                        <span className="auth-brand-name">DevDSA</span>
                    </div>
                    <div className="auth-tagline">
                        <p>Track your DSA progress,<br />practice with active recall,<br />and keep your streak alive.</p>
                    </div>
                    <div className="auth-left-footer">
                    </div>
                </div>

                <div className="auth-right">
                    <div className="auth-form-wrap">
                        <h2 className="auth-heading">
                            {isSignUp ? 'Create your account' : 'Log in'}
                        </h2>
                        {!isSignUp && (
                            <p className="auth-subtext">Welcome back. Enter your credentials below.</p>
                        )}
                        {isSignUp && (
                            <p className="auth-subtext">Sign up to start syncing your questions.</p>
                        )}

                        <form onSubmit={handleAuth} className="auth-form">
                            <div className="auth-field">
                                <label htmlFor="auth-email">Email</label>
                                <input
                                    id="auth-email"
                                    type="email"
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    disabled={loading || lockoutSeconds > 0}
                                    required
                                    autoComplete="email"
                                />
                            </div>
                             <div className="auth-field">
                                 <label htmlFor="auth-password">Password</label>
                                 <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%' }}>
                                     <input
                                         id="auth-password"
                                         type={showPassword ? 'text' : 'password'}
                                         placeholder="••••••••"
                                         value={password}
                                         onChange={(e) => setPassword(e.target.value)}
                                         disabled={loading || lockoutSeconds > 0}
                                         required
                                         autoComplete={isSignUp ? 'new-password' : 'current-password'}
                                         style={{ width: '100%', paddingRight: '50px' }}
                                     />
                                     <button
                                         type="button"
                                         onClick={() => setShowPassword(!showPassword)}
                                         style={{
                                             position: 'absolute',
                                             right: '10px',
                                             background: 'none',
                                             border: 'none',
                                             color: '#6a9aac',
                                             cursor: 'pointer',
                                             fontSize: '12px',
                                             fontWeight: '600',
                                             userSelect: 'none',
                                             padding: '4px'
                                         }}
                                     >
                                         {showPassword ? 'Hide' : 'Show'}
                                     </button>
                                 </div>
                             </div>

                            {lockoutSeconds > 0 && (
                                <div className="auth-msg auth-msg-warn">
                                    Too many failures. Try again in {lockoutSeconds}s.
                                </div>
                            )}

                            {errorMsg && lockoutSeconds <= 0 && (
                                <div className="auth-msg auth-msg-warn">
                                    {errorMsg}
                                </div>
                            )}

                            {successMsg && (
                                <div className="auth-msg auth-msg-ok">
                                    {successMsg}
                                </div>
                            )}

                            <button
                                type="submit"
                                className="auth-submit"
                                disabled={loading || lockoutSeconds > 0}
                            >
                                {loading ? 'Hang on...' : (isSignUp ? 'Create account' : 'Log in')}
                            </button>
                        </form>

                        <p className="auth-switch">
                            {isSignUp ? 'Already have an account? ' : "Don't have one? "}
                            <button
                                type="button"
                                onClick={() => {
                                    setIsSignUp(!isSignUp);
                                    setErrorMsg(null);
                                    setSuccessMsg(null);
                                }}
                            >
                                {isSignUp ? 'Log in instead' : 'Sign up'}
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Auth;
