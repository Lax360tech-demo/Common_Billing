import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Zap, Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import api from '../api/client';

export const Login = () => {
  const { login } = useAuth();
  const { showToast } = useApp();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginFieldsEnabled, setLoginFieldsEnabled] = useState(false);

  const [isForgotOpen, setIsForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotToken, setForgotToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [forgotStep, setForgotStep] = useState(1);
  const [forgotLoading, setForgotLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await login(identifier.trim(), password);
      showToast('Welcome to Lax360 Billing!', 'success');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const detail = err.response?.data?.detail;
      let message = 'Unable to sign in. Check your email/phone and password.';

      if (Array.isArray(detail)) {
        message = detail.map((item) => item.msg).join(', ');
      } else if (typeof detail === 'string') {
        message = detail;
      } else if (err.message === 'Network Error') {
        message =
          'Cannot connect to the backend. Check that it is running and that the API URL is correct.';
      } else if (err.message) {
        message = err.message;
      }

      showToast(message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRequestResetToken = async (e) => {
    e.preventDefault();
    setForgotLoading(true);

    try {
      const response = await api.post('/auth/forgot-password', {
        email: forgotEmail.trim(),
      });

      const token = response.data?.token || '';
      setForgotToken(token);
      setForgotStep(2);

      if (token) {
        showToast(`Reset token: ${token}`, 'info');
      } else {
        showToast(
          response.data?.message ||
            'If the account exists, reset instructions were generated.',
          'info'
        );
      }
    } catch (err) {
      showToast(
        err.response?.data?.detail || 'Error requesting password reset.',
        'error'
      );
    } finally {
      setForgotLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setForgotLoading(true);

    try {
      await api.post('/auth/reset-password', {
        email: forgotEmail.trim(),
        token: forgotToken.trim(),
        new_password: newPassword,
      });

      showToast('Password updated! You can now sign in.', 'success');
      setIsForgotOpen(false);
      setForgotStep(1);
      setForgotToken('');
      setNewPassword('');
    } catch (err) {
      showToast(
        err.response?.data?.detail || 'Error resetting password.',
        'error'
      );
    } finally {
      setForgotLoading(false);
    }
  };

  const closeForgotModal = () => {
    setIsForgotOpen(false);
    setForgotStep(1);
    setForgotToken('');
    setNewPassword('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-950 p-4 selection:bg-indigo-500 selection:text-white">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-2xl p-8 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white shadow-lg shadow-indigo-600/30">
            <Zap className="h-6 w-6 fill-white" />
          </div>

          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            LAX<span className="text-indigo-600 dark:text-indigo-400">360</span>{' '}
            BILLING
          </h1>

          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Universal Business Billing &amp; POS Management Software
          </p>
        </div>

        {/* Login Form */}
        <form
          onSubmit={handleSubmit}
          autoComplete="off"
          className="space-y-4"
        >
          <div>
            <label
              htmlFor="login-identifier"
              className="text-[11px] font-bold uppercase tracking-wider text-slate-500"
            >
              Email or Phone
            </label>

            <div className="relative mt-1">
              <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                id="login-identifier"
                type="text"
                name="lax360_login_identifier"
                autoComplete="off"
                readOnly={!loginFieldsEnabled}
                required
                value={identifier}
                onFocus={() => setLoginFieldsEnabled(true)}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold focus:outline-indigo-600"
                placeholder="Enter email or phone"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center">
              <label
                htmlFor="login-password"
                className="text-[11px] font-bold uppercase tracking-wider text-slate-500"
              >
                Password
              </label>

              <button
                type="button"
                onClick={() => setIsForgotOpen(true)}
                className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Forgot?
              </button>
            </div>

            <div className="relative mt-1">
              <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                name="lax360_login_password"
                autoComplete="new-password"
                readOnly={!loginFieldsEnabled}
                required
                value={password}
                onFocus={() => setLoginFieldsEnabled(true)}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold focus:outline-indigo-600"
                placeholder="Enter password"
              />

              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="flex items-center gap-2 cursor-pointer text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>Remember me</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-extrabold text-xs shadow-lg shadow-indigo-600/30 transition flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
            style={{ backgroundColor: 'var(--theme-primary, #4f46e5)' }}
          >
            <span>
              {isSubmitting ? 'Authenticating...' : 'Sign In to Lax360'}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        {/* Registration Link */}
        <p className="text-center text-xs text-slate-500">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="font-extrabold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Register Business
          </Link>
        </p>
      </div>

      {/* Forgot Password Modal */}
      {isForgotOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Reset Account Password
            </h2>

            {forgotStep === 1 ? (
              <form onSubmit={handleRequestResetToken} className="space-y-3">
                <p className="text-xs text-slate-500">
                  Enter your registered email address to request a reset token.
                </p>

                <input
                  type="email"
                  required
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="Email address"
                  autoComplete="off"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                />

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={closeForgotModal}
                    className="px-4 py-2 rounded-xl border text-xs font-bold"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="px-5 py-2 rounded-xl bg-indigo-600 disabled:opacity-60 text-white text-xs font-bold"
                  >
                    {forgotLoading ? 'Requesting...' : 'Request Token'}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-3">
                <p className="text-xs text-slate-500">
                  Enter the reset token and your new password.
                </p>

                <input
                  type="text"
                  required
                  value={forgotToken}
                  onChange={(e) => setForgotToken(e.target.value)}
                  placeholder="Reset token"
                  autoComplete="off"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold"
                />

                <input
                  type="password"
                  required
                  minLength={4}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password"
                  autoComplete="new-password"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                />

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setForgotStep(1);
                      setForgotToken('');
                      setNewPassword('');
                    }}
                    className="px-4 py-2 rounded-xl border text-xs font-bold"
                  >
                    Back
                  </button>

                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="px-5 py-2 rounded-xl bg-indigo-600 disabled:opacity-60 text-white text-xs font-bold"
                  >
                    {forgotLoading ? 'Updating...' : 'Set New Password'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;