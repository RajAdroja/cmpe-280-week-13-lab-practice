/**
 * Form.tsx — CMPE 280 Week 13 Lab, Part 1
 *
 * GitHub Copilot Demo: Login form with email + password + remember me
 * Generated with Copilot assistance, then extended with:
 *  - Full WCAG 2.1 AA accessibility (aria-* attributes, roles, live regions)
 *  - Password strength meter
 *  - Show/hide password toggle
 *  - Client-side validation with meaningful error messages
 *  - Smooth micro-animations
 *  - OAuth social login buttons (stretch goal)
 *
 * Copilot prompt used:
 *   // Create a login form with email + password + submit button
 */

import { useState, useId, useRef, useEffect } from 'react';

/* ---- Types ---- */
interface FormValues {
  email: string;
  password: string;
  rememberMe: boolean;
}

interface FormErrors {
  email?: string;
  password?: string;
}

type SubmitState = 'idle' | 'loading' | 'success' | 'error';

/* ---- Password Strength ---- */
function getPasswordStrength(password: string): { score: number; label: string } {
  if (!password) return { score: 0, label: '' };
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  return { score, label: labels[score] };
}

/* ---- Validation ---- */
function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  if (!values.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!values.password) {
    errors.password = 'Password is required.';
  } else if (values.password.length < 8) {
    errors.password = 'Password must be at least 8 characters.';
  }

  return errors;
}

/* ---- Icons (inline SVGs for zero-dep) ---- */
const MailIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect width="20" height="16" x="2" y="4" rx="2"/>
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
  </svg>
);

const LockIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect width="18" height="11" x="3" y="11" rx="2" ry="2"/>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
  </svg>
);

const EyeIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
);

const EyeOffIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/>
    <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/>
    <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/>
    <line x1="2" x2="22" y1="2" y2="22"/>
  </svg>
);

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
);

const GithubIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
  </svg>
);

const CheckIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);

const AlertIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10"/>
    <line x1="12" x2="12" y1="8" y2="12"/>
    <line x1="12" x2="12.01" y1="16" y2="16"/>
  </svg>
);

/* ====================================================================
   Main Form Component
   ==================================================================== */
interface LoginFormProps {
  onSuccess?: (email: string) => void;
}

export function LoginForm({ onSuccess }: LoginFormProps) {
  const emailId = useId();
  const passwordId = useId();
  const rememberMeId = useId();
  const emailErrorId = useId();
  const passwordErrorId = useId();
  const statusId = useId();

  const [values, setValues] = useState<FormValues>({
    email: '',
    password: '',
    rememberMe: false,
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [submitState, setSubmitState] = useState<SubmitState>('idle');
  const [statusMessage, setStatusMessage] = useState('');

  const emailRef = useRef<HTMLInputElement>(null);

  // Focus email field on mount
  useEffect(() => {
    emailRef.current?.focus();
  }, []);

  const strength = getPasswordStrength(values.password);

  /* ---- Handlers ---- */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, checked, type } = e.target;
    setValues(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    // Clear error on change if field was touched
    if (touched[name]) {
      const newErrors = validate({
        ...values,
        [name]: type === 'checkbox' ? checked : value,
      });
      setErrors(prev => ({ ...prev, [name]: newErrors[name as keyof FormErrors] }));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    const newErrors = validate(values);
    setErrors(prev => ({ ...prev, [name]: newErrors[name as keyof FormErrors] }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Mark all fields as touched
    setTouched({ email: true, password: true });
    const newErrors = validate(values);
    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      setStatusMessage('Please fix the errors before submitting.');
      // Focus the first error field
      if (newErrors.email) emailRef.current?.focus();
      return;
    }

    setSubmitState('loading');
    setStatusMessage('Signing in, please wait…');

    // Simulate async authentication
    await new Promise(resolve => setTimeout(resolve, 1800));

    setSubmitState('success');
    setStatusMessage('Successfully signed in! Welcome back.');
    onSuccess?.(values.email);
  };

  const handleReset = () => {
    setValues({ email: '', password: '', rememberMe: false });
    setErrors({});
    setTouched({});
    setSubmitState('idle');
    setStatusMessage('');
    setTimeout(() => emailRef.current?.focus(), 50);
  };

  /* ---- Render: Success State ---- */
  if (submitState === 'success') {
    return (
      <div className="success-card" role="status" aria-live="polite" aria-label="Login successful">
        <div className="success-icon" aria-hidden="true">
          <CheckIcon />
        </div>
        <h2 className="success-title">Welcome back!</h2>
        <p className="success-body">
          You're signed in as <strong>{values.email}</strong>.
          {values.rememberMe && " We\u2019ll remember you on this device."}
        </p>
        <button
          id="back-to-login-btn"
          className="btn-back"
          onClick={handleReset}
          type="button"
        >
          ← Back to Login
        </button>
      </div>
    );
  }

  /* ---- Render: Form ---- */
  return (
    <form
      id="login-form"
      className="login-form"
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby="form-title"
    >
      {/* Accessible live region for status messages */}
      <div
        id={statusId}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {statusMessage}
      </div>

      {/* Email Field */}
      <div className="field">
        <label htmlFor={emailId} className="field-label">
          Email address
          <span className="required" aria-label="required">*</span>
        </label>
        <div className="input-wrapper">
          <span className="input-icon">
            <MailIcon />
          </span>
          <input
            ref={emailRef}
            id={emailId}
            name="email"
            type="email"
            className={`field-input ${
              touched.email && errors.email ? 'is-invalid' :
              touched.email && !errors.email && values.email ? 'is-valid' : ''
            }`}
            value={values.email}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="you@example.com"
            autoComplete="email"
            required
            aria-required="true"
            aria-describedby={errors.email ? emailErrorId : undefined}
            aria-invalid={touched.email && !!errors.email ? 'true' : 'false'}
            disabled={submitState === 'loading'}
          />
        </div>
        {touched.email && errors.email && (
          <p id={emailErrorId} className="field-error" role="alert">
            <AlertIcon />
            {errors.email}
          </p>
        )}
      </div>

      {/* Password Field */}
      <div className="field">
        <label htmlFor={passwordId} className="field-label">
          Password
          <span className="required" aria-label="required">*</span>
        </label>
        <div className="input-wrapper">
          <span className="input-icon">
            <LockIcon />
          </span>
          <input
            id={passwordId}
            name="password"
            type={showPassword ? 'text' : 'password'}
            className={`field-input ${
              touched.password && errors.password ? 'is-invalid' :
              touched.password && !errors.password && values.password ? 'is-valid' : ''
            }`}
            value={values.password}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Min. 8 characters"
            autoComplete="current-password"
            required
            aria-required="true"
            aria-describedby={errors.password ? passwordErrorId : undefined}
            aria-invalid={touched.password && !!errors.password ? 'true' : 'false'}
            disabled={submitState === 'loading'}
            style={{ paddingRight: 'calc(var(--space-4) + 32px + var(--space-2))' }}
          />
          <button
            type="button"
            className="input-action"
            onClick={() => setShowPassword(p => !p)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
            disabled={submitState === 'loading'}
          >
            {showPassword ? <EyeOffIcon /> : <EyeIcon />}
          </button>
        </div>
        {touched.password && errors.password && (
          <p id={passwordErrorId} className="field-error" role="alert">
            <AlertIcon />
            {errors.password}
          </p>
        )}

        {/* Password Strength Meter (stretch goal) */}
        {values.password.length > 0 && !errors.password && (
          <div className="strength-meter" aria-label={`Password strength: ${strength.label}`}>
            <div className="strength-bars" role="progressbar" aria-valuenow={strength.score} aria-valuemin={0} aria-valuemax={4}>
              {[1, 2, 3, 4].map(bar => (
                <div
                  key={bar}
                  className={`strength-bar ${strength.score >= bar ? `active-${strength.score}` : ''}`}
                />
              ))}
            </div>
            {strength.label && (
              <span className="strength-label">
                Strength: <strong>{strength.label}</strong>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Remember Me + Forgot Password */}
      <div className="form-row">
        <label htmlFor={rememberMeId} className="checkbox-label">
          <input
            id={rememberMeId}
            name="rememberMe"
            type="checkbox"
            checked={values.rememberMe}
            onChange={handleChange}
            disabled={submitState === 'loading'}
          />
          Remember me for 30 days
        </label>
        <a
          href="#forgot-password"
          className="forgot-link"
          onClick={e => { e.preventDefault(); alert('Password reset flow would go here.'); }}
        >
          Forgot password?
        </a>
      </div>

      {/* Submit Button */}
      <button
        id="login-submit-btn"
        type="submit"
        className="btn-submit"
        disabled={submitState === 'loading'}
        aria-busy={submitState === 'loading'}
        aria-label={submitState === 'loading' ? 'Signing in, please wait' : 'Sign in to your account'}
      >
        {submitState === 'loading' ? (
          <>
            <span className="spinner" aria-hidden="true" />
            Signing in…
          </>
        ) : (
          'Sign in →'
        )}
      </button>

      {/* Divider */}
      <div className="divider" role="separator">
        <span>or continue with</span>
      </div>

      {/* Social OAuth Buttons (stretch goal) */}
      <div className="social-row">
        <button
          id="google-login-btn"
          type="button"
          className="btn-social"
          onClick={() => alert('Google OAuth flow would go here.')}
          aria-label="Continue with Google"
          disabled={submitState === 'loading'}
        >
          <GoogleIcon />
          Google
        </button>
        <button
          id="github-login-btn"
          type="button"
          className="btn-social"
          onClick={() => alert('GitHub OAuth flow would go here.')}
          aria-label="Continue with GitHub"
          disabled={submitState === 'loading'}
        >
          <GithubIcon />
          GitHub
        </button>
      </div>

      {/* Sign Up Link */}
      <p className="signup-row">
        Don't have an account?{' '}
        <a
          href="#signup"
          className="signup-link"
          onClick={e => { e.preventDefault(); alert('Sign up flow would go here.'); }}
        >
          Create one free
        </a>
      </p>

      {/* Screen reader only styles */}
      <style>{`.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }`}</style>
    </form>
  );
}

export default LoginForm;
