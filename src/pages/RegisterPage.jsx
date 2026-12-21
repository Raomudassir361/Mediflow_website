import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, Phone, User } from 'lucide-react';
import { useStore } from '../controllers/StoreController';
import { useGsapPageAnimations } from '../utils/gsapMotion';

export const RegisterPage = () => {
  const { register } = useStore();
  const pageRef = useRef(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useGsapPageAnimations(pageRef, []);

  const validateField = (field, value) => {
    let message = '';
    if (field === 'name') {
      if (!value.trim()) message = 'Full name is required.';
      else if (value.trim().length < 2) message = 'Full name must be at least 2 characters.';
      else if (value.trim().length > 100) message = 'Full name must be 100 characters or fewer.';
    }
    if (field === 'email') {
      if (!value.trim()) message = 'Email address is required.';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) message = 'Enter a valid email address.';
      else if (value.trim().length > 254) message = 'Email address must be 254 characters or fewer.';
    }
    if (field === 'phone') {
      const normalizedPhone = value.replace(/[\s()-]/g, '');
      if (!normalizedPhone) message = 'Mobile phone is required.';
      else if (!/^03\d{9}$/.test(normalizedPhone)) message = 'Mobile phone must be exactly 11 digits and start with 03.';
    }
    if (field === 'password') {
      if (!value) message = 'Password is required.';
      else if (value.length < 8) message = 'Password must be at least 8 characters.';
      else if (value.length > 128) message = 'Password must be 128 characters or fewer.';
      else if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) message = 'Password must include at least one letter and one number.';
    }
    if (field === 'confirmPassword') {
      if (!value) message = 'Please confirm your password.';
      else if (value !== password) message = 'Passwords do not match.';
    }
    setFieldErrors((previous) => ({ ...previous, [field]: message }));
    return message;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    const nextErrors = {
      name: validateField('name', name),
      email: validateField('email', email),
      phone: validateField('phone', phone),
      password: validateField('password', password),
      confirmPassword: validateField('confirmPassword', confirmPassword),
    };
    if (Object.values(nextErrors).some(Boolean)) return;

    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        ...(phone.trim() ? { phone: phone.replace(/[\s()-]/g, '') } : {}),
      });
      setSuccess(true);
    } catch (requestError) {
      setError(requestError.message);
      if (requestError.details) setFieldErrors((previous) => ({ ...previous, ...requestError.details }));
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
          <h1 className="text-2xl font-bold text-navy">Create MediFlow Account</h1>
          <p className="text-sm text-muted">
            Create a customer account to save delivery addresses and track your orders.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-3 text-sm text-red-700">{error}</p>}
          {success && (
            <p role="status" className="rounded-xl bg-green-50 px-3.5 py-3 text-sm text-green-800">
              Account created. Check your email to verify it, then sign in.
            </p>
          )}
          <div>
            <label htmlFor="reg-name" className="block text-xs font-semibold text-navy mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="reg-name"
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (fieldErrors.name) setFieldErrors((previous) => ({ ...previous, name: '' }));
                }}
                onBlur={(e) => validateField('name', e.target.value)}
                placeholder="Full Name"
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? 'reg-name-error' : undefined}
                className={`w-full h-11 pl-10 pr-4 rounded-xl border text-sm text-navy focus:border-primary focus:outline-none ${
                  fieldErrors.name ? 'border-red-500' : 'border-border'
                }`}
              />
            </div>
            {fieldErrors.name && <p id="reg-name-error" className="mt-1.5 text-xs text-red-700">{fieldErrors.name}</p>}
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-semibold text-navy mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="reg-email"
                type="email"
                required
                maxLength={254}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors((previous) => ({ ...previous, email: '' }));
                }}
                onBlur={(e) => validateField('email', e.target.value)}
                placeholder="you@example.com"
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'reg-email-error' : undefined}
                className={`w-full h-11 pl-10 pr-4 rounded-xl border text-sm text-navy focus:border-primary focus:outline-none ${
                  fieldErrors.email ? 'border-red-500' : 'border-border'
                }`}
              />
            </div>
            {fieldErrors.email && <p id="reg-email-error" className="mt-1.5 text-xs text-red-700">{fieldErrors.email}</p>}
          </div>

          <div>
            <label htmlFor="reg-phone" className="block text-xs font-semibold text-navy mb-1.5">
              Mobile Phone
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="reg-phone"
                type="tel"
                required
                maxLength={11}
                value={phone}
                onChange={(e) => {
                  const digitsOnly = e.target.value.replace(/[^\d]/g, '').slice(0, 11);
                  setPhone(digitsOnly);
                  if (fieldErrors.phone) setFieldErrors((previous) => ({ ...previous, phone: '' }));
                }}
                onBlur={(e) => validateField('phone', e.target.value)}
                placeholder="03002348910"
                aria-invalid={Boolean(fieldErrors.phone)}
                aria-describedby={fieldErrors.phone ? 'reg-phone-error' : undefined}
                className={`w-full h-11 pl-10 pr-4 rounded-xl border text-sm text-navy focus:border-primary focus:outline-none ${
                  fieldErrors.phone ? 'border-red-500' : 'border-border'
                }`}
              />
            </div>
            {fieldErrors.phone && <p id="reg-phone-error" className="mt-1.5 text-xs text-red-700">{fieldErrors.phone}</p>}
          </div>

          <div>
            <label htmlFor="reg-pass" className="block text-xs font-semibold text-navy mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="reg-pass"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                maxLength={128}
                pattern="(?=.*[A-Za-z])(?=.*[0-9]).{8,128}"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) setFieldErrors((previous) => ({ ...previous, password: '' }));
                  if (confirmPassword && fieldErrors.confirmPassword) {
                    setFieldErrors((previous) => ({
                      ...previous,
                      confirmPassword: e.target.value === confirmPassword ? '' : 'Passwords do not match.',
                    }));
                  }
                }}
                onBlur={(e) => validateField('password', e.target.value)}
                placeholder="At least 8 characters, including a number"
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? 'reg-password-error' : undefined}
                className={`w-full h-11 pl-10 pr-11 rounded-xl border text-sm text-navy focus:border-primary focus:outline-none ${
                  fieldErrors.password ? 'border-red-500' : 'border-border'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label="Toggle password visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-navy cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {fieldErrors.password && <p id="reg-password-error" className="mt-1.5 text-xs text-red-700">{fieldErrors.password}</p>}
          </div>

          <div>
            <label htmlFor="reg-confirm-pass" className="block text-xs font-semibold text-navy mb-1.5">
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="reg-confirm-pass"
                type={showPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (fieldErrors.confirmPassword) setFieldErrors((previous) => ({ ...previous, confirmPassword: '' }));
                }}
                onBlur={(e) => validateField('confirmPassword', e.target.value)}
                placeholder="Re-enter your password"
                aria-invalid={Boolean(fieldErrors.confirmPassword)}
                aria-describedby={fieldErrors.confirmPassword ? 'reg-confirm-password-error' : undefined}
                className={`w-full h-11 pl-10 pr-4 rounded-xl border text-sm text-navy focus:border-primary focus:outline-none ${
                  fieldErrors.confirmPassword ? 'border-red-500' : 'border-border'
                }`}
              />
            </div>
            {fieldErrors.confirmPassword && (
              <p id="reg-confirm-password-error" className="mt-1.5 text-xs text-red-700">{fieldErrors.confirmPassword}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-11 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer disabled:cursor-wait"
          >
            {submitting ? 'Creating Account…' : 'Create Account'}
          </button>
        </form>

        <div className="text-center text-sm text-muted pt-2 border-t border-border">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-primary hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};
