import React, { useState } from 'react';
import { Lock, LogIn, ShieldCheck } from 'lucide-react';

interface AdminLoginProps {
  onSuccess: (adminEmail: string, adminName: string) => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onSuccess }) => {
  const [email, setEmail] = useState('');
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');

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
          Sign in to manage members, track acquisition channels, plan events, and review inquiries.
        </p>

        <form onSubmit={handlePasscodeSubmit} className="mt-6 space-y-3.5">
          <div>
            <label className="block text-[12px] font-semibold text-[#374151] mb-1">
              Admin Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@elurueec.org"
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
                placeholder="Enter admin passcode"
                className="w-full rounded-xl border border-gray-200 bg-[#FAFAFB] pl-9 pr-3.5 py-2.5 text-[13.5px] focus:border-[#1D63ED] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p className="text-[12.5px] font-medium text-rose-600">{error}</p>
          )}

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#141518] hover:bg-[#1F2127] text-white py-3 text-[14px] font-semibold cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>Enter Command Center</span>
          </button>
        </form>
      </div>
    </div>
  );
};
