import React, { useState } from 'react';
import { ChevronRight, UserPlus, Check } from 'lucide-react';
import { LeakXLogo } from '../common/LeakXLogo';
import { UnifiedHeader } from '../common/UnifiedHeader';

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
  const [customEmailOpen, setCustomEmailOpen] = useState(false);
  const [customEmail, setCustomEmail] = useState('');

  const handleAccountSelect = (email: string) => {
    setSelectedEmail(email);
    setStep('consent');
  };

  const avatarInitial = (selectedEmail.trim()[0] || 'A').toUpperCase();

  return (
    <div className="w-full h-full min-h-0 lx-page flex flex-col select-none relative overflow-hidden">
      <UnifiedHeader
        title="Sign in with Google"
        subtitle={step === 'choose-account' ? 'Choose Account • Continue to LEAKX' : 'OAuth Consent • leakx.app'}
        onBack={step === 'consent' ? () => setStep('choose-account') : onCancel}
        rightSlot={
          <div className="lx-header-btn w-10 h-10 rounded-2xl flex items-center justify-center shrink-0">
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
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
          </div>
        }
      />

      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 py-5 space-y-4">
        {step === 'choose-account' ? (
          <div className="space-y-4">
            <div className="px-1">
              <h2 className="font-display text-[17px] font-bold text-[#091220]">
                Choose an account
              </h2>
              <p className="text-[12px] text-[#0891B2] font-semibold mt-0.5">
                to continue to LEAKX
              </p>
            </div>

            <div className="space-y-3">
              {/* Account 1 */}
              <button
                type="button"
                onClick={() => handleAccountSelect('aadhithya.s@gmail.com')}
                className="lx-card w-full p-4 flex items-center justify-between gap-3 active:scale-[0.98] transition-transform cursor-pointer"
              >
                <div className="flex items-center gap-3 text-left min-w-0 flex-1">
                  <div className="w-10 h-10 rounded-2xl bg-[#0891B2] text-white font-display font-bold flex items-center justify-center text-sm shrink-0">
                    A
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-[13px] font-bold text-[#091220] truncate">
                      Aadhithya S
                    </h3>
                    <p className="text-[11px] text-[#091220] truncate">
                      aadhithya.s@gmail.com
                    </p>
                  </div>
                </div>
                <ChevronRight size={18} className="text-[#091220] shrink-0" />
              </button>

              {/* Account 2 */}
              <button
                type="button"
                onClick={() => handleAccountSelect('aadhithya.work@gmail.com')}
                className="lx-card w-full p-4 flex items-center justify-between gap-3 active:scale-[0.98] transition-transform cursor-pointer"
              >
                <div className="flex items-center gap-3 text-left min-w-0 flex-1">
                  <div className="w-10 h-10 rounded-2xl bg-[#08111E] text-white font-display font-bold flex items-center justify-center text-sm shrink-0">
                    A
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-[13px] font-bold text-[#091220] truncate">
                      Aadhithya Work
                    </h3>
                    <p className="text-[11px] text-[#091220] truncate">
                      aadhithya.work@gmail.com
                    </p>
                  </div>
                </div>
                <ChevronRight size={18} className="text-[#091220] shrink-0" />
              </button>

              {/* Use another account (Figma dashed card + inline email entry) */}
              {!customEmailOpen ? (
                <button
                  type="button"
                  onClick={() => setCustomEmailOpen(true)}
                  className="w-full p-4 rounded-[20px] border border-dashed border-[#091220]/25 bg-white/60 hover:bg-white flex items-center gap-3 text-[#091220] active:scale-[0.985] transition-all cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-2xl bg-[#0891B2]/12 text-[#0891B2] flex items-center justify-center shrink-0">
                    <UserPlus size={18} />
                  </div>
                  <span className="font-display text-[13px] font-bold text-[#091220] truncate">
                    Use another account
                  </span>
                </button>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (customEmail.trim().includes('@')) {
                      handleAccountSelect(customEmail.trim());
                    }
                  }}
                  className="lx-card p-3.5 space-y-2.5"
                >
                  <label className="lx-label block">Enter Google Email</label>
                  <input
                    type="email"
                    value={customEmail}
                    onChange={(e) => setCustomEmail(e.target.value)}
                    placeholder="name@gmail.com"
                    className="lx-input"
                    required
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCustomEmailOpen(false)}
                      className="lx-btn-secondary flex-1 min-h-[40px] text-[12px] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="lx-btn-primary flex-1 min-h-[40px] text-[12px] cursor-pointer"
                    >
                      Continue
                    </button>
                  </div>
                </form>
              )}
            </div>

            <p className="text-[11px] text-[#091220]/68 leading-relaxed px-1 pt-1">
              To continue, Google will share your name, email address, language preference, and profile picture with LEAKX.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Selected Account Pill */}
            <div className="flex justify-center">
              <div className="lx-card-inset inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-[12px] text-[#091220] max-w-full">
                <span className="w-5 h-5 rounded-full bg-[#0891B2] text-[10px] text-white font-bold flex items-center justify-center shrink-0">
                  {avatarInitial}
                </span>
                <span className="font-semibold truncate">{selectedEmail}</span>
              </div>
            </div>

            <div className="lx-card p-5 flex flex-col items-center text-center space-y-2.5">
              <div className="px-5 py-3 rounded-2xl bg-gradient-to-br from-[#08111E] via-[#0F2036] to-[#132944] border border-[#0891B2]/35 shadow-sm">
                <LeakXLogo size="md" showText={true} onDarkBackground={true} />
              </div>
              <span className="font-mono-tech text-[11px] text-[#0891B2] font-semibold">
                leakx.app
              </span>
              <p className="font-display text-[14px] font-bold text-[#091220]">
                LEAKX wants access to your Google account
              </p>
            </div>

            {/* Permissions List */}
            <div className="lx-card p-4 space-y-2.5">
              <p className="lx-label">Requested Permissions</p>
              <div className="lx-card-inset p-3 flex items-center gap-3 text-[12px] font-medium text-[#091220]">
                <div className="w-6 h-6 rounded-full bg-[#0891B2]/15 text-[#0891B2] flex items-center justify-center shrink-0">
                  <Check size={14} />
                </div>
                <span className="min-w-0">See your name, email, and profile picture</span>
              </div>

              <div className="lx-card-inset p-3 flex items-center gap-3 text-[12px] font-medium text-[#091220]">
                <div className="w-6 h-6 rounded-full bg-[#0891B2]/15 text-[#0891B2] flex items-center justify-center shrink-0">
                  <Check size={14} />
                </div>
                <span className="min-w-0">Know that you have a Google account</span>
              </div>
            </div>

            <p className="text-[11px] text-[#091220] leading-relaxed text-center px-2">
              Make sure you trust LEAKX. You may be sharing sensitive info with this app.{' '}
              <span className="text-[#0891B2] font-semibold underline cursor-pointer">
                Learn more about how this data will be handled.
              </span>
            </p>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      {step === 'consent' && (
        <div className="px-4 pb-5 pt-2 flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setStep('choose-account')}
            className="lx-btn-secondary flex-1 min-h-[46px] text-[13px] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onSuccess}
            className="lx-btn-primary flex-1 min-h-[48px] text-[13px] cursor-pointer"
          >
            Allow
          </button>
        </div>
      )}
    </div>
  );
};
