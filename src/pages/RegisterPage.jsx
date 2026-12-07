import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Mail, Phone, User } from 'lucide-react';
import { useStore } from '../controllers/StoreController';
import { useGsapPageAnimations } from '../utils/gsapMotion';

export const RegisterPage = () => {
  const { register } = useStore();
  const pageRef = useRef(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useGsapPageAnimations(pageRef, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        ...(phone.trim() ? { phone: phone.trim() } : {}),
      });
      setSuccess(true);
    } catch (requestError) {
      setError(requestError.message);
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
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name"
                className="w-full h-11 pl-10 pr-4 rounded-xl border border-border text-sm text-navy focus:border-primary focus:outline-none"
              />
            </div>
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
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-11 pl-10 pr-4 rounded-xl border border-border text-sm text-navy focus:border-primary focus:outline-none"
              />
            </div>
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
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+92 300 2348910"
                className="w-full h-11 pl-10 pr-4 rounded-xl border border-border text-sm text-navy focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-pass" className="block text-xs font-semibold text-navy mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="reg-pass"
                type="password"
                required
                minLength={8}
                pattern="(?=.*[A-Za-z])(?=.*[0-9]).{8,128}"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters, including a number"
                className="w-full h-11 pl-10 pr-4 rounded-xl border border-border text-sm text-navy focus:border-primary focus:outline-none"
              />
            </div>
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
