import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, UserPlus, Check } from 'lucide-react';
import { LeakXLogo } from '../common/LeakXLogo';

interface GoogleSignInModalProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export const GoogleSignInModal: React.FC<GoogleSignInModalProps> = ({
  onSuccess,
  onCancel,
}) => {
  const [step, setStep] = useState<'choose-account' | 'consent'>('choose-account');
  const [selectedEmail, setSelectedEmail] = useState('aadhithya.s@gmail.com');

  const handleAccountSelect = (email: string) => {
    setSelectedEmail(email);
    setStep('consent');
  };

  return (
    <div className="w-full h-full min-h-0 bg-white text-slate-800 flex flex-col justify-between p-6 select-none relative overflow-y-auto">
      {/* Top bar with Google Branding */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <button
          onClick={step === 'consent' ? () => setStep('choose-account') : onCancel}
          className="text-slate-500 hover:text-slate-900 p-1 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <ChevronLeft size={20} />
        </button>
        <div className="flex items-center space-x-2">
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.65v3.05h3.9c2.28-2.1 3.64-5.2 3.64-9.14z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.9-3.05c-1.08.72-2.45 1.16-4.03 1.16-3.1 0-5.73-2.1-6.67-4.92H1.27v3.13C3.25 21.3 7.31 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.33 14.28c-.24-.72-.38-1.49-.38-2.28s.14-1.56.38-2.28V6.59H1.27C.46 8.21 0 10.05 0 12s.46 3.79 1.27 5.41l4.06-3.13z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.7 1.27 6.59l4.06 3.13c.94-2.82 3.57-4.97 6.67-4.97z"
            />
          </svg>
          <span className="text-sm font-semibold text-slate-800">
            Sign in with Google
          </span>
        </div>
        <div className="w-5" />
      </div>

      {step === 'choose-account' ? (
        /* Choose Account Screen */
        <div className="flex-1 flex flex-col justify-start pt-6 space-y-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Choose an account
            </h2>
            <p className="text-xs text-cyan-600 font-medium mt-0.5">
              to continue to LeakX
            </p>
          </div>

          <div className="space-y-3 pt-2">
            {/* Account 1 */}
            <button
              onClick={() => handleAccountSelect('aadhithya.s@gmail.com')}
              className="w-full bg-slate-50 hover:bg-slate-100/80 border border-slate-200 text-slate-900 rounded-2xl p-4 flex items-center justify-between shadow-2xs active:scale-98 transition-all cursor-pointer"
            >
              <div className="flex items-center space-x-3 text-left">
                <div className="w-10 h-10 rounded-full bg-[#0284c7] text-white font-bold flex items-center justify-center text-sm shadow-sm">
                  A
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Aadhithya S
                  </h3>
                  <p className="text-xs text-slate-500">
                    aadhithya.s@gmail.com
                  </p>
                </div>
              </div>
              <ChevronRight size={18} className="text-slate-400" />
            </button>

            {/* Account 2 */}
            <button
              onClick={() => handleAccountSelect('aadhithya.work@gmail.com')}
              className="w-full bg-slate-50 hover:bg-slate-100/80 border border-slate-200 text-slate-900 rounded-2xl p-4 flex items-center justify-between shadow-2xs active:scale-98 transition-all cursor-pointer"
            >
              <div className="flex items-center space-x-3 text-left">
                <div className="w-10 h-10 rounded-full bg-[#6366f1] text-white font-bold flex items-center justify-center text-sm shadow-sm">
                  A
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Aadhithya Work
                  </h3>
                  <p className="text-xs text-slate-500">
                    aadhithya.work@gmail.com
                  </p>
                </div>
              </div>
              <ChevronRight size={18} className="text-slate-400" />
            </button>

            {/* Use another account */}
            <button
              onClick={() => handleAccountSelect('new.user@gmail.com')}
              className="w-full bg-white border border-dashed border-slate-300 hover:border-slate-400 hover:bg-slate-50/60 rounded-2xl p-4 flex items-center space-x-3 text-slate-700 active:scale-98 transition-all cursor-pointer"
            >
              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                <UserPlus size={18} />
              </div>
              <span className="text-sm font-medium text-slate-700">
                Use another account
              </span>
            </button>
          </div>
        </div>
      ) : (
        /* Consent Screen */
        <div className="flex-1 flex flex-col justify-start pt-6 space-y-4">
          {/* Selected Account Pill */}
          <div className="flex justify-center">
            <div className="inline-flex items-center space-x-2 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-full text-xs text-slate-700 shadow-2xs">
              <span className="w-5 h-5 rounded-full bg-cyan-600 text-[10px] text-white font-bold flex items-center justify-center">
                A
              </span>
              <span className="font-medium">{selectedEmail}</span>
            </div>
          </div>

          <div className="flex flex-col items-center text-center my-3">
            <LeakXLogo size="md" showText={false} />
            <span className="text-xs text-slate-500 mt-1 font-medium">leakx.app</span>
            <p className="text-xs text-slate-700 font-semibold mt-4">
              LeakX wants access to your Google account
            </p>
          </div>

          {/* Permissions List */}
          <div className="space-y-3">
            <div className="bg-slate-50 border border-slate-200 text-slate-800 rounded-2xl p-3.5 flex items-center space-x-3 text-xs font-medium shadow-2xs">
              <div className="w-6 h-6 rounded-full bg-cyan-100 text-cyan-700 flex items-center justify-center shrink-0">
                <Check size={14} />
              </div>
              <span>See your name, email, and profile picture</span>
            </div>

            <div className="bg-slate-50 border border-slate-200 text-slate-800 rounded-2xl p-3.5 flex items-center space-x-3 text-xs font-medium shadow-2xs">
              <div className="w-6 h-6 rounded-full bg-cyan-100 text-cyan-700 flex items-center justify-center shrink-0">
                <Check size={14} />
              </div>
              <span>Know that you have a Google account</span>
            </div>
          </div>

          <p className="text-[10px] text-slate-500 leading-relaxed text-center px-4 pt-2">
            Make sure you trust LeakX. You may be sharing sensitive info with this app.{' '}
            <span className="text-cyan-600 underline cursor-pointer">Learn more about how this data will be handled.</span>
          </p>
        </div>
      )}

      {/* Action Buttons */}
      {step === 'consent' && (
        <div className="flex items-center space-x-3 pt-4 border-t border-slate-100">
          <button
            onClick={() => setStep('choose-account')}
            className="flex-1 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer active:scale-98 transition-all"
          >
            Cancel
          </button>
          <button
            onClick={onSuccess}
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#0080ff] to-[#00b4d8] text-xs font-semibold text-white shadow-md hover:from-[#0070e0] hover:to-[#009ec0] cursor-pointer active:scale-98 transition-all"
          >
            Allow
          </button>
        </div>
      )}
    </div>
  );
};
