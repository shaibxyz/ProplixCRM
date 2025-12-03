
import React, { useState } from 'react';
import { UserProfile } from '../types';

interface AuthProps {
    onLogin: (user: UserProfile) => void;
    apiUrl: string;
}

type AuthView = 'login' | 'register' | 'otp_verify' | 'forgot_password' | 'reset_password';

export const Auth: React.FC<AuthProps> = ({ onLogin, apiUrl }) => {
    const [view, setView] = useState<AuthView>('login');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    
    // Form Data
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [otp, setOtp] = useState('');

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        try {
            const res = await fetch(`${apiUrl}/index.php?action=login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();
            if (data.success) {
                // The user object from backend needs to match UserProfile type
                const userProfile: UserProfile = {
                    id: data.user.id,
                    name: data.user.name,
                    email: data.user.email,
                    avatarUrl: data.user.avatar_url || 'https://i.pravatar.cc/150',
                    role: data.user.role,
                    phone: data.user.phone || '',
                    whatsapp: data.user.whatsapp || '',
                    company: data.user.company || '',
                    country: data.user.country || 'India',
                };
                onLogin(userProfile);
            } else {
                setError(data.message);
                if (data.require_verification) {
                    setMessage("Please verify your email.");
                    setView('otp_verify');
                }
            }
        } catch (err) {
            setError("Login failed. Check server connection.");
        }
        setIsLoading(false);
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        setMessage('');
        try {
            const res = await fetch(`${apiUrl}/index.php?action=register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password })
            });
            const data = await res.json();
            if (data.success) {
                setMessage(data.message);
                setView('otp_verify');
            } else {
                setError(data.message);
            }
        } catch (err) { setError("Registration failed."); }
        setIsLoading(false);
    };

    const handleVerifyOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        setMessage('');
        try {
            const res = await fetch(`${apiUrl}/index.php?action=verify_otp`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, otp })
            });
            const data = await res.json();
            if (data.success) {
                setMessage("Verification successful! Please login.");
                setView('login');
                setPassword('');
            } else {
                setError(data.message);
            }
        } catch (err) { setError("Verification failed."); }
        setIsLoading(false);
    };

    const handleForgotPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        setMessage('');
        try {
            const res = await fetch(`${apiUrl}/index.php?action=forgot_password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });
            const data = await res.json();
            if (data.success) {
                setMessage(data.message);
                setView('reset_password');
            } else {
                setError(data.message);
            }
        } catch (err) { setError("Request failed."); }
        setIsLoading(false);
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        setMessage('');
        try {
            const res = await fetch(`${apiUrl}/index.php?action=reset_password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, otp, password })
            });
            const data = await res.json();
            if (data.success) {
                setMessage("Password reset! Please login.");
                setView('login');
                setPassword('');
            } else {
                setError(data.message);
            }
        } catch (err) { setError("Reset failed."); }
        setIsLoading(false);
    };

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
                <h2 className="text-2xl font-bold text-center text-indigo-600 dark:text-indigo-400 mb-2">Proplix CRM</h2>
                <p className="text-center text-gray-500 dark:text-gray-400 text-sm mb-6">Real Estate Management</p>

                {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm dark:bg-red-900/30 dark:text-red-300">{error}</div>}
                {message && <div className="bg-green-100 text-green-700 p-3 rounded mb-4 text-sm dark:bg-green-900/30 dark:text-green-300">{message}</div>}

                {view === 'login' && (
                    <form onSubmit={handleLogin} className="space-y-4">
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Login</h3>
                        <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white" required />
                        <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white" required />
                        <button type="submit" disabled={isLoading} className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 disabled:opacity-50">
                            {isLoading ? 'Logging in...' : 'Login'}
                        </button>
                        <div className="flex justify-between text-sm mt-2">
                            <button type="button" onClick={() => setView('forgot_password')} className="text-indigo-600 hover:underline">Forgot Password?</button>
                            <button type="button" onClick={() => { setView('register'); setError(''); setMessage(''); }} className="text-indigo-600 hover:underline font-bold">Sign Up</button>
                        </div>
                    </form>
                )}

                {view === 'register' && (
                    <form onSubmit={handleRegister} className="space-y-4">
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Create Account</h3>
                        <input type="text" placeholder="Full Name" value={name} onChange={e => setName(e.target.value)} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white" required />
                        <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white" required />
                        <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white" required />
                        <button type="submit" disabled={isLoading} className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 disabled:opacity-50">
                            {isLoading ? 'Registering...' : 'Sign Up'}
                        </button>
                        <div className="text-center text-sm">
                            Already have an account? <button type="button" onClick={() => { setView('login'); setError(''); setMessage(''); }} className="text-indigo-600 hover:underline font-bold">Login</button>
                        </div>
                    </form>
                )}

                {(view === 'otp_verify' || view === 'reset_password') && (
                    <form onSubmit={view === 'otp_verify' ? handleVerifyOtp : handleResetPassword} className="space-y-4">
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">{view === 'otp_verify' ? 'Verify Email' : 'Reset Password'}</h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Enter the OTP sent to {email}</p>
                        <input type="text" placeholder="Enter OTP" value={otp} onChange={e => setOtp(e.target.value)} className="w-full p-2 border rounded text-center tracking-widest dark:bg-gray-700 dark:border-gray-600 dark:text-white" required />
                        {view === 'reset_password' && <input type="password" placeholder="New Password" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white" required />}
                        <button type="submit" disabled={isLoading} className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 disabled:opacity-50">
                            {isLoading ? 'Processing...' : (view === 'otp_verify' ? 'Verify OTP' : 'Reset Password')}
                        </button>
                        <div className="text-center text-sm">
                            <button type="button" onClick={() => setView('login')} className="text-gray-500 hover:underline">Back to Login</button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};
