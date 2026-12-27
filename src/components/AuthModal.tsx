import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, Loader2, Sparkles, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { DialogShell } from './DialogShell';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onAuthenticated?: () => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthModal({ open, onClose, onAuthenticated }: AuthModalProps) {
  const { login, register } = useAuth();
  const { showToast } = useToast();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const switchMode = (nextMode: 'login' | 'register') => {
    setMode(nextMode);
    setTouched({});
    setError(null);
  };

  const fillDemoUser = () => {
    setMode('login');
    setEmail('demo@quickbite.app');
    setPassword('QuickBite123!');
    setError(null);
  };

  const nameError =
    mode === 'register' && touched.name && name.trim().length < 2
      ? 'Name must be at least 2 characters.'
      : null;

  const emailError =
    touched.email && !EMAIL_RE.test(email.trim())
      ? 'Enter an email address in the format you@example.com.'
      : null;

  const passwordError =
    touched.password && password.length < 6
      ? 'Password must be at least 6 characters.'
      : null;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setTouched({ name: true, email: true, password: true });
    setError(null);

    if (!EMAIL_RE.test(email.trim()) || password.length < 6) {
      return;
    }
    if (mode === 'register' && name.trim().length < 2) {
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === 'login') {
        const loggedIn = await login(email.trim(), password);
        showToast({
          variant: 'success',
          title: `Welcome back, ${loggedIn.name}!`,
          description: 'You are signed in and ready to order.',
        });
      } else {
        const created = await register({
          name: name.trim(),
          email: email.trim(),
          password,
          address: address.trim(),
          phone: phone.trim(),
        });
        showToast({
          variant: 'success',
          title: `Account created for ${created.name}`,
          description: 'Your QuickBite profile is ready.',
        });
      }

      onClose();
      onAuthenticated?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DialogShell
      open={open}
      onClose={onClose}
      labelledBy="auth-dialog-title"
      className="max-h-[90vh] max-w-md overflow-hidden"
    >
      <div className="flex max-h-[90vh] flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h1 id="auth-dialog-title" className="text-lg font-extrabold text-slate-900">
            {mode === 'login' ? 'Sign in to QuickBite' : 'Create your account'}
          </h1>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close authentication modal"
            className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto p-6">
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`rounded-lg py-2 text-xs font-bold transition ${
                mode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`rounded-lg py-2 text-xs font-bold transition ${
                mode === 'register' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Create Account
            </button>
          </div>

          {mode === 'login' && (
            <div className="mt-4 flex items-center justify-between rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-2.5">
              <div className="text-xs text-brand-900">
                <p className="font-bold">Try Demo Account</p>
                <p className="text-[11px] text-brand-700">demo@quickbite.app</p>
              </div>
              <button
                type="button"
                onClick={fillDemoUser}
                className="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Fill
              </button>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3.5">
            {mode === 'register' && (
              <div>
                <label htmlFor="auth-name" className="block text-xs font-bold text-slate-700">
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  minLength={2}
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
                  aria-invalid={nameError ? 'true' : 'false'}
                  aria-describedby={nameError ? 'auth-name-error' : undefined}
                  placeholder="Alex Morgan"
                  className={`qb-input mt-1 ${nameError ? 'is-invalid' : ''}`}
                />
                {nameError && (
                  <p id="auth-name-error" className="mt-1 text-xs font-medium text-red-600">
                    Error: {nameError}
                  </p>
                )}
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-bold text-slate-700">
                Email Address
              </label>
              <span className="block text-[11px] text-slate-500">Format: you@example.com</span>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
                aria-invalid={emailError ? 'true' : 'false'}
                aria-describedby={emailError ? 'auth-email-error' : undefined}
                placeholder="alex@example.com"
                className={`qb-input mt-1 ${emailError ? 'is-invalid' : ''}`}
              />
              {emailError && (
                <p id="auth-email-error" className="mt-1 text-xs font-medium text-red-600">
                  Error: {emailError}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-xs font-bold text-slate-700">
                Password
              </label>
              <span className="block text-[11px] text-slate-500">Minimum 6 characters</span>
              <div className="relative mt-1">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
                  aria-invalid={passwordError ? 'true' : 'false'}
                  aria-describedby={passwordError ? 'auth-password-error' : undefined}
                  placeholder="••••••••"
                  className={`qb-input pr-10 ${passwordError ? 'is-invalid' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {passwordError && (
                <p id="auth-password-error" className="mt-1 text-xs font-medium text-red-600">
                  Error: {passwordError}
                </p>
              )}
            </div>

            {mode === 'register' && (
              <>
                <div>
                  <label htmlFor="auth-address" className="block text-xs font-bold text-slate-700">
                    Default Delivery Address (optional)
                  </label>
                  <input
                    id="auth-address"
                    type="text"
                    autoComplete="street-address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="742 Evergreen Terrace, Apt 4B"
                    className="qb-input mt-1"
                  />
                </div>
                <div>
                  <label htmlFor="auth-phone" className="block text-xs font-bold text-slate-700">
                    Phone Number (optional)
                  </label>
                  <input
                    id="auth-phone"
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 234-5678"
                    className="qb-input mt-1"
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>{mode === 'login' ? 'Signing in...' : 'Creating account...'}</span>
                </>
              ) : (
                <span>{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
              )}
            </button>
          </form>
        </div>
      </div>
    </DialogShell>
  );
}
