import React, { FormEvent, useState } from 'react';

type AuthUser = {
  id?: string;
  userId?: string;
  email?: string;
  fullName?: string;
  name?: string;
  role?: string;
  department?: string;
};

type LoginResponse = {
  success?: boolean;
  message?: string;
  error?: string;
  accessToken?: string;
  refreshToken?: string;
  expiresAt?: number;
  user?: AuthUser;
};

type RegisterResponse = {
  success?: boolean;
  message?: string;
  error?: string;
  user?: AuthUser;
};

type ForgotPasswordResponse = {
  success?: boolean;
  message?: string;
  error?: string;
};

type ResetPasswordResponse = {
  success?: boolean;
  message?: string;
  error?: string;
};

/**
 * Complete authentication service contract.
 *
 * This fixes the TypeScript errors:
 * - register
 * - forgotPassword
 * - resetPassword
 *
 * are now explicitly part of the service type.
 */
interface AuthService {
  getHealth(): Promise<unknown>;

  login(
    email: string,
    password: string,
  ): Promise<LoginResponse>;

  register(
    fullName: string,
    email: string,
    password: string,
  ): Promise<RegisterResponse>;

  forgotPassword(
    email: string,
  ): Promise<ForgotPasswordResponse>;

  resetPassword(
    token: string,
    password: string,
  ): Promise<ResetPasswordResponse>;
}

const API_BASE = '/api';

const parseResponse = async <T,>(
  response: Response,
): Promise<T> => {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data?.error ||
        data?.message ||
        `Request failed with status ${response.status}`,
    );
  }

  return data as T;
};

/**
 * Authentication service.
 *
 * IMPORTANT:
 * Your current backend uses:
 * POST /api/auth/signup
 * POST /api/auth/login
 *
 * The forgot/reset methods are prepared for:
 * POST /api/auth/forgot-password
 * POST /api/auth/reset-password
 *
 * Those two backend routes must exist for those two operations
 * to work at runtime.
 */
const authService: AuthService = {
  async getHealth() {
    const response = await fetch(`${API_BASE}/health`);

    return parseResponse(response);
  },

  async login(
    email: string,
    password: string,
  ): Promise<LoginResponse> {
    const response = await fetch(
      `${API_BASE}/auth/login`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
        }),
      },
    );

    return parseResponse<LoginResponse>(response);
  },

  async register(
    fullName: string,
    email: string,
    password: string,
  ): Promise<RegisterResponse> {
    const response = await fetch(
      `${API_BASE}/auth/signup`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullName,
          email,
          password,
          role: 'Product Designer',
          department: 'Engineering',
        }),
      },
    );

    return parseResponse<RegisterResponse>(response);
  },

  async forgotPassword(
    email: string,
  ): Promise<ForgotPasswordResponse> {
    const response = await fetch(
      `${API_BASE}/auth/forgot-password`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
        }),
      },
    );

    return parseResponse<ForgotPasswordResponse>(
      response,
    );
  },

  async resetPassword(
    token: string,
    password: string,
  ): Promise<ResetPasswordResponse> {
    const response = await fetch(
      `${API_BASE}/auth/reset-password`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token,
          password,
        }),
      },
    );

    return parseResponse<ResetPasswordResponse>(
      response,
    );
  },
};

type LoginProps = {
  onLogin: (accessToken: string) => void;
};

type AuthPage =
  | 'login'
  | 'register'
  | 'forgot'
  | 'reset';

export const Login: React.FC<LoginProps> = ({
  onLogin,
}) => {
  const [page, setPage] =
    useState<AuthPage>('login');

  const [email, setEmail] = useState('');
  const [password, setPassword] =
    useState('');
  const [fullName, setFullName] =
    useState('');
  const [confirmPassword, setConfirmPassword] =
    useState('');
  const [resetToken, setResetToken] =
    useState('');

  const [showPassword, setShowPassword] =
    useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState('');

  const [success, setSuccess] =
    useState('');

  const clearMessages = () => {
    setError('');
    setSuccess('');
  };

  const switchPage = (nextPage: AuthPage) => {
    clearMessages();
    setPage(nextPage);
  };

  const handleLogin = async (
    event: FormEvent,
  ) => {
    event.preventDefault();

    clearMessages();

    const normalizedEmail =
      email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      setError(
        'Please enter your email and password.',
      );
      return;
    }

    try {
      setLoading(true);

      const result =
        await authService.login(
          normalizedEmail,
          password,
        );

      if (
        !result.success ||
        !result.accessToken
      ) {
        throw new Error(
          result.error ||
            'Login failed. Please check your credentials.',
        );
      }

      /*
       * App.tsx stores the token as:
       * projectflow_access_token
       */
      onLogin(result.accessToken);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Login failed. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (
    event: FormEvent,
  ) => {
    event.preventDefault();

    clearMessages();

    const normalizedName =
      fullName.trim();

    const normalizedEmail =
      email.trim().toLowerCase();

    if (
      !normalizedName ||
      !normalizedEmail ||
      !password ||
      !confirmPassword
    ) {
      setError(
        'Please fill in all fields.',
      );
      return;
    }

    if (password.length < 8) {
      setError(
        'Password must be at least 8 characters.',
      );
      return;
    }

    if (password !== confirmPassword) {
      setError(
        'Passwords do not match.',
      );
      return;
    }

    try {
      setLoading(true);

      const result =
        await authService.register(
          normalizedName,
          normalizedEmail,
          password,
        );

      if (!result.success) {
        throw new Error(
          result.error ||
            'Account creation failed.',
        );
      }

      /*
       * Backend currently returns:
       * "Account created successfully. You can now log in."
       */
      setSuccess(
        result.message ||
          'Account created successfully. You can now log in.',
      );

      setFullName('');
      setEmail(normalizedEmail);
      setPassword('');
      setConfirmPassword('');

      /*
       * Automatically return to login page
       * after showing the success message.
       */
      window.setTimeout(() => {
        setPage('login');
        setSuccess(
          'Account created successfully. You can now log in.',
        );
      }, 1800);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to create account.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (
    event: FormEvent,
  ) => {
    event.preventDefault();

    clearMessages();

    const normalizedEmail =
      email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError(
        'Please enter your email address.',
      );
      return;
    }

    try {
      setLoading(true);

      const result =
        await authService.forgotPassword(
          normalizedEmail,
        );

      if (!result.success) {
        throw new Error(
          result.error ||
            'Unable to send password reset request.',
        );
      }

      setSuccess(
        result.message ||
          'Password reset instructions have been sent to your email.',
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to process password reset.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (
    event: FormEvent,
  ) => {
    event.preventDefault();

    clearMessages();

    if (!resetToken.trim()) {
      setError(
        'Please enter your reset token.',
      );
      return;
    }

    if (!password) {
      setError(
        'Please enter your new password.',
      );
      return;
    }

    if (password.length < 8) {
      setError(
        'Password must be at least 8 characters.',
      );
      return;
    }

    if (password !== confirmPassword) {
      setError(
        'Passwords do not match.',
      );
      return;
    }

    try {
      setLoading(true);

      const result =
        await authService.resetPassword(
          resetToken.trim(),
          password,
        );

      if (!result.success) {
        throw new Error(
          result.error ||
            'Password reset failed.',
        );
      }

      setPassword('');
      setConfirmPassword('');
      setResetToken('');

      setSuccess(
        result.message ||
          'Password reset successfully. You can now log in.',
      );

      window.setTimeout(() => {
        setPage('login');
        setSuccess(
          'Password reset successfully. You can now log in.',
        );
      }, 1800);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to reset password.',
      );
    } finally {
      setLoading(false);
    }
  };

  const renderLogo = () => (
    <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-900/20">
      <svg
        viewBox="0 0 24 24"
        className="h-10 w-10"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M4 19V9l8-5 8 5v10" />
        <path d="M8 19v-6h8v6M3 19h18" />
      </svg>
    </div>
  );

  const renderPasswordInput = (
    value: string,
    setValue: React.Dispatch<
      React.SetStateAction<string>
    >,
    show: boolean,
    setShow: React.Dispatch<
      React.SetStateAction<boolean>
    >,
    placeholder: string,
    autoComplete: string,
  ) => (
    <div className="relative">
      <input
        type={show ? 'text' : 'password'}
        value={value}
        onChange={(event) =>
          setValue(event.target.value)
        }
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 pr-16 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 dark:border-zinc-700 dark:bg-[#090D13] dark:focus:border-emerald-500"
      />

      <button
        type="button"
        onClick={() =>
          setShow((current) => !current)
        }
        className="absolute right-3 top-1/2 -translate-y-1/2 px-2 text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
      >
        {show ? 'Hide' : 'Show'}
      </button>
    </div>
  );

  const renderMessages = () => (
    <>
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/20 dark:text-red-300">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-emerald-300">
          {success}
        </div>
      )}
    </>
  );

  const renderLogin = () => (
    <>
      <div className="mb-6">
        <h2 className="text-xl font-semibold">
          Welcome back
        </h2>

        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Sign in to continue to your dashboard.
        </p>
      </div>

      <form
        onSubmit={handleLogin}
        className="space-y-5"
      >
        <div>
          <label className="mb-2 block text-sm font-medium">
            Email address
          </label>

          <input
            type="email"
            value={email}
            onChange={(event) =>
              setEmail(event.target.value)
            }
            placeholder="you@example.com"
            autoComplete="email"
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 dark:border-zinc-700 dark:bg-[#090D13]"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Password
          </label>

          {renderPasswordInput(
            password,
            setPassword,
            showPassword,
            setShowPassword,
            'Enter your password',
            'current-password',
          )}
        </div>

        {renderMessages()}

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() =>
              switchPage('forgot')
            }
            className="text-sm font-medium text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
          >
            Forgot password?
          </button>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-900/15 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading
            ? 'Signing in...'
            : 'Sign in'}
        </button>

        <div className="text-center text-sm text-zinc-500">
          Don't have an account?{' '}
          <button
            type="button"
            onClick={() =>
              switchPage('register')
            }
            className="font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
          >
            Register
          </button>
        </div>
      </form>
    </>
  );

  const renderRegister = () => (
    <>
      <div className="mb-6">
        <h2 className="text-xl font-semibold">
          Create your account
        </h2>

        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Register to start using ProjectFlow.
        </p>
      </div>

      <form
        onSubmit={handleRegister}
        className="space-y-5"
      >
        <div>
          <label className="mb-2 block text-sm font-medium">
            Full name
          </label>

          <input
            type="text"
            value={fullName}
            onChange={(event) =>
              setFullName(event.target.value)
            }
            placeholder="Your full name"
            autoComplete="name"
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 dark:border-zinc-700 dark:bg-[#090D13]"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Email address
          </label>

          <input
            type="email"
            value={email}
            onChange={(event) =>
              setEmail(event.target.value)
            }
            placeholder="you@example.com"
            autoComplete="email"
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 dark:border-zinc-700 dark:bg-[#090D13]"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Password
          </label>

          {renderPasswordInput(
            password,
            setPassword,
            showPassword,
            setShowPassword,
            'Minimum 8 characters',
            'new-password',
          )}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Confirm password
          </label>

          {renderPasswordInput(
            confirmPassword,
            setConfirmPassword,
            showConfirmPassword,
            setShowConfirmPassword,
            'Confirm your password',
            'new-password',
          )}
        </div>

        {renderMessages()}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading
            ? 'Creating account...'
            : 'Create account'}
        </button>

        <div className="text-center text-sm text-zinc-500">
          Already have an account?{' '}
          <button
            type="button"
            onClick={() =>
              switchPage('login')
            }
            className="font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
          >
            Sign in
          </button>
        </div>
      </form>
    </>
  );

  const renderForgotPassword = () => (
    <>
      <div className="mb-6">
        <h2 className="text-xl font-semibold">
          Forgot password?
        </h2>

        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Enter your email address and we'll send
          instructions to reset your password.
        </p>
      </div>

      <form
        onSubmit={handleForgotPassword}
        className="space-y-5"
      >
        <div>
          <label className="mb-2 block text-sm font-medium">
            Email address
          </label>

          <input
            type="email"
            value={email}
            onChange={(event) =>
              setEmail(event.target.value)
            }
            placeholder="you@example.com"
            autoComplete="email"
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 dark:border-zinc-700 dark:bg-[#090D13]"
          />
        </div>

        {renderMessages()}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading
            ? 'Sending...'
            : 'Send reset instructions'}
        </button>

        <div className="text-center">
          <button
            type="button"
            onClick={() =>
              switchPage('login')
            }
            className="text-sm font-medium text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
          >
            ← Back to sign in
          </button>
        </div>

        <div className="border-t border-zinc-200 pt-4 text-center dark:border-zinc-800">
          <button
            type="button"
            onClick={() =>
              switchPage('reset')
            }
            className="text-xs text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300"
          >
            Have a reset token? Reset password
          </button>
        </div>
      </form>
    </>
  );

  const renderResetPassword = () => (
    <>
      <div className="mb-6">
        <h2 className="text-xl font-semibold">
          Reset password
        </h2>

        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Enter your reset token and choose a new
          password.
        </p>
      </div>

      <form
        onSubmit={handleResetPassword}
        className="space-y-5"
      >
        <div>
          <label className="mb-2 block text-sm font-medium">
            Reset token
          </label>

          <input
            type="text"
            value={resetToken}
            onChange={(event) =>
              setResetToken(event.target.value)
            }
            placeholder="Enter reset token"
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 dark:border-zinc-700 dark:bg-[#090D13]"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            New password
          </label>

          {renderPasswordInput(
            password,
            setPassword,
            showPassword,
            setShowPassword,
            'Minimum 8 characters',
            'new-password',
          )}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Confirm new password
          </label>

          {renderPasswordInput(
            confirmPassword,
            setConfirmPassword,
            showConfirmPassword,
            setShowConfirmPassword,
            'Confirm your new password',
            'new-password',
          )}
        </div>

        {renderMessages()}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading
            ? 'Resetting...'
            : 'Reset password'}
        </button>

        <div className="text-center">
          <button
            type="button"
            onClick={() =>
              switchPage('login')
            }
            className="text-sm font-medium text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
          >
            ← Back to sign in
          </button>
        </div>
      </form>
    </>
  );

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-[#080B11] text-zinc-900 dark:text-zinc-100 flex items-center justify-center px-4 py-10 font-sans antialiased">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute -bottom-40 -right-40 h-[30rem] w-[30rem] rounded-full bg-amber-500/5 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="mb-8 text-center">
          {renderLogo()}

          <h1 className="text-3xl font-bold tracking-tight">
            ProjectFlow
          </h1>

          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
            Project management workspace
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white/95 p-7 shadow-2xl shadow-zinc-900/10 backdrop-blur dark:border-zinc-800 dark:bg-[#0D1118]/95 dark:shadow-black/30">
          {page === 'login' &&
            renderLogin()}

          {page === 'register' &&
            renderRegister()}

          {page === 'forgot' &&
            renderForgotPassword()}

          {page === 'reset' &&
            renderResetPassword()}
        </div>

        <p className="mt-6 text-center text-xs text-zinc-500">
          ProjectFlow · Secure project management
        </p>
      </div>
    </div>
  );
};

export default Login;