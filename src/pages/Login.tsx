/* import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { AlertTriangle, Info, Mail, Shield, Eye, EyeOff } from 'lucide-react';
import { supabase } from '../lib/supabase';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, resetPassword, isLoading: authLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [showTwoFactor, setShowTwoFactor] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [showResetPrompt, setShowResetPrompt] = useState(false);
  const [initialCheckDone, setInitialCheckDone] = useState(false);

  // Check if we're already logged in
  useEffect(() => {
    const checkSession = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (data.session) {
          const from = (location.state as any)?.from?.pathname || '/dashboard';
          navigate(from, { replace: true });
        }
      } catch (err) {
        console.error('Error checking session:', err);
      } finally {
        setInitialCheckDone(true);
      }
    };

    checkSession();
  }, [navigate, location]);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password: string) => {
    return password.length >= 6;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setShowResetPrompt(false);

    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    if (!validatePassword(password)) {
      setError('Password must be at least 6 characters long');
      return;
    }

    setIsLoading(true);

    try {
      // Directly attempt login without checking 2FA status first
      await login(email, password);
      const from = (location.state as any)?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    } catch (err) {
      if (err instanceof Error) {
        // Check if the error is related to 2FA
        if (err.message.includes('Invalid login credentials')) {
          setError('The email or password you entered is incorrect.');
          setShowResetPrompt(true);
        } else if (err.message.includes('Email not confirmed')) {
          setError('Please verify your email address before logging in.');
        } else if (err.message.includes('mfa')) {
          // If the error indicates MFA is required, show the 2FA input
          setShowTwoFactor(true);
          setError(null);
        } else {
          setError(err.message);
        }
      } else {
        setError('An unexpected error occurred. Please try again later.');
      }
      console.error('Login error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTwoFactorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      // Verify the 2FA token
      const { data: verifyData, error: verifyError } =
        await supabase.functions.invoke('verify-2fa-token', {
          body: { token: twoFactorCode, email },
        });

      if (verifyError) throw verifyError;

      // Try login again after 2FA verification
      await login(email, password);
      const from = (location.state as any)?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to verify 2FA code'
      );
      console.error('2FA verification error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!validateEmail(email)) {
      setError('Please enter a valid email address to reset your password');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await resetPassword(email);
      setResetSent(true);
      setShowResetPrompt(false);
      setError(null);
    } catch (err) {
      setError('Failed to send password reset email. Please try again later.');
      console.error('Reset password error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Show loading state while checking authentication
  if (authLoading || !initialCheckDone) {
    return (
      <div className="flex flex-col justify-center min-h-screen py-12 bg-gray-50 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center">
          <div className="w-12 h-12 border-b-2 border-indigo-600 rounded-full animate-spin"></div>
          <span className="ml-3 text-gray-600">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col justify-center min-h-screen py-12 bg-gray-50 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <img
            src="/rerecruit.jpg"
            alt="Re-Recruit Logo"
            className="w-auto h-24"
          />
        </div>
        <h2 className="mt-6 text-3xl font-extrabold text-center text-gray-900">
          Sign in to your account
        </h2>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="px-4 py-8 bg-white shadow sm:rounded-lg sm:px-10">
          <div className="p-4 mb-6 border-l-4 border-blue-400 bg-blue-50">
            <div className="flex">
              <div className="flex-shrink-0">
                <Info className="w-5 h-5 text-blue-400" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-blue-700">
                  This is a managed platform. Please contact your administrator
                  if you need help accessing your account.
                </p>
              </div>
            </div>
          </div>

          {error && (
            <div className="p-4 mb-4 border-l-4 border-red-400 bg-red-50">
              <div className="flex">
                <div className="flex-shrink-0">
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-700">{error}</p>
                  {showResetPrompt && (
                    <p className="mt-2 text-sm text-red-700">
                      If you've forgotten your password, you can reset it using
                      the link below.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {resetSent && (
            <div className="p-4 mb-4 border-l-4 border-green-400 bg-green-50">
              <div className="flex">
                <div className="flex-shrink-0">
                  <Mail className="w-5 h-5 text-green-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm text-green-700">
                    Password reset instructions have been sent to your email
                    address. Please check your inbox and follow the instructions
                    to reset your password.
                  </p>
                </div>
              </div>
            </div>
          )}

          {!showTwoFactor ? (
            <form className="space-y-6" onSubmit={handleLogin}>
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-700"
                >
                  Email
                </label>
                <div className="mt-1">
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError(null);
                      setShowResetPrompt(false);
                    }}
                    className="block w-full px-3 py-2 placeholder-gray-400 border border-gray-300 rounded-md shadow-sm appearance-none focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    placeholder="Enter your work email"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-700"
                >
                  Password
                </label>
                <div className="relative mt-1">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError(null);
                      setShowResetPrompt(false);
                    }}
                    className="block w-full px-3 py-2 pr-10 placeholder-gray-400 border border-gray-300 rounded-md shadow-sm appearance-none focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 flex items-center pr-3"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5 text-gray-400" />
                    ) : (
                      <Eye className="w-5 h-5 text-gray-400" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex justify-center w-full px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                >
                  {isLoading ? 'Signing in...' : 'Sign in'}
                </button>
              </div>
            </form>
          ) : (
            <form className="space-y-6" onSubmit={handleTwoFactorSubmit}>
              <div className="flex items-center justify-center mb-4">
                <Shield className="w-12 h-12 text-indigo-500" />
              </div>
              <h3 className="text-lg font-medium text-center text-gray-900">
                Two-Factor Authentication
              </h3>
              <p className="text-sm text-center text-gray-500">
                Please enter the verification code from your authenticator app.
              </p>
              <div>
                <label htmlFor="twoFactorCode" className="sr-only">
                  Verification Code
                </label>
                <input
                  id="twoFactorCode"
                  name="twoFactorCode"
                  type="text"
                  required
                  value={twoFactorCode}
                  onChange={(e) =>
                    setTwoFactorCode(
                      e.target.value.replace(/\D/g, '').substring(0, 6)
                    )
                  }
                  className="block w-full px-3 py-2 tracking-widest text-center placeholder-gray-400 border border-gray-300 rounded-md shadow-sm appearance-none focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="Enter 6-digit code"
                  maxLength={6}
                  pattern="\d{6}"
                  autoComplete="one-time-code"
                />
              </div>
              <button
                type="submit"
                disabled={isLoading || twoFactorCode.length !== 6}
                className="flex justify-center w-full px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
              >
                {isLoading ? 'Verifying...' : 'Verify'}
              </button>
              <button
                type="button"
                onClick={() => setShowTwoFactor(false)}
                className="flex justify-center w-full px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Back to Login
              </button>
            </form>
          )}

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 text-gray-500 bg-white">Need help?</span>
              </div>
            </div>

            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={handleResetPassword}
                disabled={isLoading || !email}
                className={`text-sm text-indigo-600 hover:text-indigo-500 focus:outline-none focus:underline disabled:opacity-50 disabled:cursor-not-allowed ${
                  showResetPrompt ? 'font-semibold' : ''
                }`}
              >
                Forgot your password?
              </button>
            </div>

            <div className="mt-4 text-sm text-center text-gray-600">
              <p className="mb-2">
                If you're having trouble signing in, please contact your
                administrator for assistance.
              </p>
              <p>
                Your administrator can:
                <ul className="pl-8 mt-2 text-left list-disc">
                  <li>Verify your account status</li>
                  <li>Reset your password if needed</li>
                  <li>Ensure you have the correct access level</li>
                </ul>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
 */
import type React from 'react';
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { AlertTriangle, Info, Mail, Eye, EyeOff } from 'lucide-react';
import { supabase } from '../lib/supabase';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    login,
    resetPassword,
    isLoading: authLoading,
    isAuthenticated,
  } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [showResetPrompt, setShowResetPrompt] = useState(false);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      const from = (location.state as any)?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, location]);

  // Check session on mount
  useEffect(() => {
    const checkSession = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (session) {
          const from = (location.state as any)?.from?.pathname || '/dashboard';
          navigate(from, { replace: true });
        }
      } catch (err) {
        console.error('Error checking session:', err);
      }
    };

    checkSession();
  }, [navigate, location]);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password: string) => {
    return password.length >= 6;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setShowResetPrompt(false);

    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    if (!validatePassword(password)) {
      setError('Password must be at least 6 characters long');
      return;
    }

    setIsLoading(true);

    try {
      await login(email.trim().toLowerCase(), password);
      const from = (location.state as any)?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    } catch (err: any) {
      console.error('Login error:', err);

      const errorMessage = err?.message || '';

      if (errorMessage.includes('Invalid login credentials')) {
        setError('The email or password you entered is incorrect.');
        setShowResetPrompt(true);
      } else if (errorMessage.includes('Email not confirmed')) {
        setError('Please verify your email address before logging in.');
      } else if (errorMessage.includes('Too many requests')) {
        setError(
          'Too many login attempts. Please wait a moment and try again.'
        );
      } else if (errorMessage.includes('Network')) {
        setError('Network error. Please check your connection and try again.');
      } else {
        setError('An error occurred during login. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!validateEmail(email)) {
      setError('Please enter a valid email address to reset your password');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await resetPassword(email.trim().toLowerCase());
      setResetSent(true);
      setShowResetPrompt(false);
      setError(null);
    } catch (err: any) {
      console.error('Reset password error:', err);
      setError('Failed to send password reset email. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  // Show loading state while checking authentication
  if (authLoading) {
    return (
      <div className="flex flex-col justify-center min-h-screen py-12 bg-gray-50 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center">
          <div className="w-12 h-12 border-b-2 border-indigo-600 rounded-full animate-spin"></div>
          <span className="ml-3 text-gray-600">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col justify-center min-h-screen py-12 bg-gray-50 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <img
            src="/rerecruit.jpg"
            alt="Re-Recruit Logo"
            className="w-auto h-24"
            onError={(e) => {
              // Fallback if image fails to load
              e.currentTarget.style.display = 'none';
            }}
          />
        </div>
        <h2 className="mt-6 text-3xl font-extrabold text-center text-gray-900">
          Sign in to your account
        </h2>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="px-4 py-8 bg-white shadow sm:rounded-lg sm:px-10">
          <div className="p-4 mb-6 border-l-4 border-blue-400 bg-blue-50">
            <div className="flex">
              <div className="flex-shrink-0">
                <Info className="w-5 h-5 text-blue-400" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-blue-700">
                  This is a managed platform. Please contact your administrator
                  if you need help accessing your account.
                </p>
              </div>
            </div>
          </div>

          {error && (
            <div className="p-4 mb-4 border-l-4 border-red-400 bg-red-50">
              <div className="flex">
                <div className="flex-shrink-0">
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-700">{error}</p>
                  {showResetPrompt && (
                    <p className="mt-2 text-sm text-red-700">
                      If you've forgotten your password, you can reset it using
                      the button below.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {resetSent && (
            <div className="p-4 mb-4 border-l-4 border-green-400 bg-green-50">
              <div className="flex">
                <div className="flex-shrink-0">
                  <Mail className="w-5 h-5 text-green-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm text-green-700">
                    Password reset instructions have been sent to your email
                    address. Please check your inbox and follow the instructions
                    to reset your password.
                  </p>
                </div>
              </div>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleLogin}>
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700"
              >
                Email
              </label>
              <div className="mt-1">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError(null);
                    setShowResetPrompt(false);
                  }}
                  className="block w-full px-3 py-2 placeholder-gray-400 border border-gray-300 rounded-md shadow-sm appearance-none focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="Enter your work email"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700"
              >
                Password
              </label>
              <div className="relative mt-1">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError(null);
                    setShowResetPrompt(false);
                  }}
                  className="block w-full px-3 py-2 pr-10 placeholder-gray-400 border border-gray-300 rounded-md shadow-sm appearance-none focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 flex items-center pr-3"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5 text-gray-400" />
                  ) : (
                    <Eye className="w-5 h-5 text-gray-400" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="flex justify-center w-full px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Signing in...' : 'Sign in'}
              </button>
            </div>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 text-gray-500 bg-white">Need help?</span>
              </div>
            </div>

            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={handleResetPassword}
                disabled={isLoading || !email}
                className={`text-sm text-indigo-600 hover:text-indigo-500 focus:outline-none focus:underline disabled:opacity-50 disabled:cursor-not-allowed ${
                  showResetPrompt ? 'font-semibold' : ''
                }`}
              >
                Forgot your password?
              </button>
            </div>

            <div className="mt-4 text-sm text-center text-gray-600">
              <p className="mb-2">
                If you're having trouble signing in, please contact your
                administrator for assistance.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
