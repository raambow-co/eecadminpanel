import React, { useState } from 'react';
import { Lock, LogIn, ShieldCheck } from 'lucide-react';
import { signInWithPopup, signInWithRedirect } from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';

interface AdminLoginProps {
  onSuccess: (adminEmail: string, adminName: string) => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onSuccess }) => {
  const [email, setEmail] = useState('katengersweb@gmail.com');
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await signInWithPopup(auth, googleProvider);
      onSuccess(
        res.user.email || 'katengersweb@gmail.com',
        res.user.displayName || 'EEC Admin'
      );
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code: string }).code)
          : '';
      if (code === 'auth/popup-blocked') {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch {
          setError('Popup blocked. Allow popups or use the passcode below.');
        }
      } else {
        setError(
          code
            ? `Google sign-in failed (${code}). You can also use passcode "eec2026" below.`
            : 'Google sign-in unavailable — use passcode "eec2026" below.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePasscodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Enter your admin email.');
      return;
    }
    if (passcode.trim() !== 'eec2026' && passcode.trim() !== 'admin') {
      setError('Invalid passcode. Use "eec2026" for admin access.');
      return;
    }
    onSuccess(email.trim(), 'EEC Chapter Admin');
  };

  return (
    <div className="min-h-[100dvh] bg-[#F6F7F9] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md card-surface rounded-3xl p-6 sm:p-9">
        <div className="flex items-center justify-between">
          <img
            src="/eec-logo.png"
            alt="Eluru Entrepreneur Club"
            className="h-14 w-auto object-contain"
          />
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-[11px] font-bold text-[#1D63ED]">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Admin Portal</span>
          </span>
        </div>

        <h1 className="mt-5 text-[24px] font-extrabold text-[#141518]">
          EEC Command Center
        </h1>
        <p className="mt-1 text-[13.5px] text-[#52525B]">
          Sign in with your admin Google account to view live Firestore registrations, members, and inquiries.
        </p>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          className="mt-6 w-full inline-flex items-center justify-center gap-2.5 rounded-full bg-[#141518] hover:bg-[#1F2127] text-white py-3 text-[14px] font-semibold shadow-sm cursor-pointer disabled:opacity-60"
        >
          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-white shrink-0">
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" aria-hidden="true">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
          </span>
          <span>{loading ? 'Signing in...' : 'Continue with Google (Admin)'}</span>
        </button>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-gray-200" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
            or local passcode
          </span>
          <div className="h-px flex-1 bg-gray-200" />
        </div>

        <form onSubmit={handlePasscodeSubmit} className="space-y-3.5">
          <div>
            <label className="block text-[12px] font-semibold text-[#374151] mb-1">
              Admin Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="katengersweb@gmail.com"
              className="w-full rounded-xl border border-gray-200 bg-[#FAFAFB] px-3.5 py-2.5 text-[13.5px] focus:border-[#1D63ED] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold text-[#374151] mb-1">
              Passcode
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter passcode"
                className="w-full rounded-xl border border-gray-200 bg-[#FAFAFB] pl-9 pr-3.5 py-2.5 text-[13.5px] focus:border-[#1D63ED] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p className="text-[12.5px] font-medium text-rose-600">{error}</p>
          )}

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-white hover:bg-gray-50 border border-gray-200 text-[#141518] py-2.5 text-[13.5px] font-semibold cursor-pointer"
          >
            <LogIn className="w-4 h-4 text-[#1D63ED]" />
            <span>Enter Command Center</span>
          </button>
        </form>
      </div>
    </div>
  );
};
