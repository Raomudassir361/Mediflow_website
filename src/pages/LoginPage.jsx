import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useStore } from '../controllers/StoreController';
import { useGsapPageAnimations } from '../utils/gsapMotion';

export const LoginPage = () => {
  const { login } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const pageRef = useRef(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useGsapPageAnimations(pageRef, []);

  const validateField = (field, value) => {
    let message = '';
    if (field === 'email') {
      if (!value.trim()) message = 'Email address is required.';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) message = 'Enter a valid email address.';
      else if (value.trim().length > 254) message = 'Email address must be 254 characters or fewer.';
    }
    if (field === 'password') {
      if (!value) message = 'Password is required.';
      else if (value.length < 8) message = 'Password must be at least 8 characters.';
      else if (value.length > 128) message = 'Password must be 128 characters or fewer.';
    }
    setFieldErrors((previous) => ({ ...previous, [field]: message }));
    return message;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const emailError = validateField('email', email);
    const passwordError = validateField('password', password);
    if (emailError || passwordError) return;

    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate(location.state?.from || '/account', { replace: true });
    } catch (requestError) {
      setError(requestError.message);
      if (requestError.details) setFieldErrors(requestError.details);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div ref={pageRef} className="max-w-md mx-auto px-4 py-12 sm:py-16">
      <div
        data-gsap="reveal"
        className="bg-white rounded-3xl border border-border p-6 sm:p-8 shadow-xs space-y-6"
      >
        <div className="text-center space-y-1.5">
          <h1 className="text-2xl font-bold text-navy">Sign In to MediFlow</h1>
          <p className="text-sm text-muted">
            Access your customer profile, saved addresses, and order history.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-3 text-sm text-red-700">{error}</p>}
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-navy mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-email"
                type="email"
                required
                maxLength={254}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors((previous) => ({ ...previous, email: '' }));
                }}
                onBlur={(e) => validateField('email', e.target.value)}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
                className={`w-full h-11 pl-10 pr-4 rounded-xl border text-sm text-navy focus:border-primary focus:outline-none ${
                  fieldErrors.email ? 'border-red-500' : 'border-border'
                }`}
              />
            </div>
            {fieldErrors.email && (
              <p id="login-email-error" className="mt-1.5 text-xs text-red-700">{fieldErrors.email}</p>
            )}
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-semibold text-navy mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                maxLength={128}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) setFieldErrors((previous) => ({ ...previous, password: '' }));
                }}
                onBlur={(e) => validateField('password', e.target.value)}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
                className={`w-full h-11 pl-10 pr-11 rounded-xl border text-sm text-navy focus:border-primary focus:outline-none ${
                  fieldErrors.password ? 'border-red-500' : 'border-border'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label="Toggle password visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-navy cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {fieldErrors.password && (
              <p id="login-password-error" className="mt-1.5 text-xs text-red-700">{fieldErrors.password}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-11 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer disabled:cursor-wait"
          >
            {submitting ? 'Signing In…' : 'Sign In'}
          </button>
        </form>

        <div className="text-center text-sm text-muted pt-2 border-t border-border">
          New to MediFlow?{' '}
          <Link to="/register" className="font-semibold text-primary hover:underline">
            Create Customer Account
          </Link>
        </div>
      </div>
    </div>
  );
};
