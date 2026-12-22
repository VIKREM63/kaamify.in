import React, { useState } from 'react';
import {
  CheckCircle2,
  KeyRound,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import {
  COMMUNITY_SOCIETIES,
  PROTOTYPE_SOCIETY_INVITE_CODES,
} from '../data/rentals';
import {
  CustomerAccount,
  ResidentVerificationProfile,
} from '../types/marketplace';
import { resolvePrototypeInviteCode } from '../utils/rentalLogic';

interface ResidentVerifyModalProps {
  isOpen: boolean;
  onClose: () => void;
  account: CustomerAccount;
  profile: ResidentVerificationProfile;
  onSaveProfile: (updated: ResidentVerificationProfile) => void;
}

const PROTOTYPE_OTP_CODE = '482910';

export const ResidentVerifyModal: React.FC<ResidentVerifyModalProps> = ({
  isOpen,
  onClose,
  account,
  profile,
  onSaveProfile,
}) => {
  const [mobile, setMobile] = useState(
    account.mobile?.replace(/\D/g, '').slice(-10) || ''
  );
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [mobileVerified, setMobileVerified] = useState(profile.mobileVerified);

  const [method, setMethod] = useState<'invite-code' | 'admin-approval'>(
    profile.approvalMethod ?? 'invite-code'
  );
  const [societyName, setSocietyName] = useState(
    profile.societyName || COMMUNITY_SOCIETIES[0]
  );
  const [localityZone, setLocalityZone] = useState(
    profile.localityZone || 'Main Gate Security Desk Handover'
  );
  const [inviteCode, setInviteCode] = useState(profile.inviteCodeUsed || '');
  const [privateUnitHint, setPrivateUnitHint] = useState(
    profile.privateUnitHint || ''
  );
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSendOtp = () => {
    setError('');
    if (!/^[6-9]\d{9}$/.test(mobile.trim())) {
      setError('Enter a valid 10-digit Indian mobile number starting with 6–9.');
      return;
    }
    setOtpSent(true);
  };

  const handleVerifyOtp = () => {
    setError('');
    if (otpInput.trim() !== PROTOTYPE_OTP_CODE) {
      setError(
        `Prototype OTP mismatch. Enter demo OTP ${PROTOTYPE_OTP_CODE} shown above.`
      );
      return;
    }
    setMobileVerified(true);
  };

  const handleSubmitVerification = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!mobileVerified) {
      setError('Please complete mobile OTP verification (prototype) first.');
      return;
    }

    if (localityZone.trim().length < 3) {
      setError('Please provide an approximate common-area handover zone.');
      return;
    }

    const now = new Date().toISOString();
    const maskedMobile = `${mobile.slice(0, 2)}******${mobile.slice(-2)}`;

    if (method === 'invite-code') {
      const matchedSociety = resolvePrototypeInviteCode(inviteCode);
      if (!matchedSociety) {
        setError(
          'Invalid society invitation code. Use one of the listed prototype invite codes or switch to Admin Approval.'
        );
        return;
      }

      onSaveProfile({
        uid: account.id,
        mobileVerified: true,
        mobileNumberMasked: maskedMobile,
        societyName: matchedSociety,
        localityZone: localityZone.trim(),
        inviteCodeUsed: inviteCode.trim().toUpperCase(),
        approvalMethod: 'invite-code',
        verificationStatus: 'Verified Resident',
        privateUnitHint: privateUnitHint.trim(),
        submittedAt: profile.submittedAt || now,
        updatedAt: now,
      });
      onClose();
      return;
    }

    if (societyName.trim().length < 3) {
      setError('Select or enter your society / community name.');
      return;
    }

    onSaveProfile({
      uid: account.id,
      mobileVerified: true,
      mobileNumberMasked: maskedMobile,
      societyName: societyName.trim(),
      localityZone: localityZone.trim(),
      approvalMethod: 'admin-approval',
      verificationStatus: 'Pending Admin Approval',
      privateUnitHint: privateUnitHint.trim(),
      submittedAt: profile.submittedAt || now,
      updatedAt: now,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0E2440]/55 dark:bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="resident-verify-title"
    >
      <div className="w-full max-w-xl bg-white dark:bg-[#0F1D32] border border-[#0E2440]/15 dark:border-slate-700 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-[#0E2440]/10 dark:border-slate-700 flex items-center justify-between bg-[#F6FAFD] dark:bg-[#13233B]">
          <div className="flex items-center gap-2.5">
            <ShieldCheck
              className="w-5 h-5 text-[#0D8A7E] dark:text-[#5BA8DF]"
              aria-hidden="true"
            />
            <div>
              <h2
                id="resident-verify-title"
                className="text-base font-bold text-[#0E2440] dark:text-white"
              >
                Contractor Yard &amp; Fleet Owner Verification
              </h2>
              <p className="text-[11px] text-[#202B38]/65 dark:text-slate-400">
                Verified badge appears only after mobile OTP + hub invite code or admin approval
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close yard verification modal"
            className="p-1.5 rounded-lg text-[#202B38]/70 dark:text-slate-300 hover:bg-[#0E2440]/10 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form
          onSubmit={handleSubmitVerification}
          className="p-6 space-y-5 overflow-y-auto text-sm"
        >
          {/* Transparent Prototype Disclosure */}
          <div className="p-3.5 rounded-xl bg-amber-50/90 dark:bg-amber-950/35 border border-[#E06D22]/30 text-xs text-[#202B38] dark:text-slate-200 flex items-start gap-2.5">
            <ShieldAlert
              className="w-4 h-4 text-[#E06D22] dark:text-[#F2985A] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <strong className="text-[#0E2440] dark:text-amber-300">
                Prototype Verification Flow:
              </strong>{' '}
              An external SMS OTP / GST KYC gateway is not connected in this preview. Mobile OTP uses a local test code rather than sending real SMS messages.
            </div>
          </div>

          {/* Step 1: Mobile OTP */}
          <div className="p-4 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] border border-[#0E2440]/10 dark:border-slate-700 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#0E2440] dark:text-white inline-flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-[#0E76BD]" aria-hidden="true" />
                Step 1 · Mobile OTP Verification (Prototype)
              </span>
              {mobileVerified && (
                <span className="text-xs font-semibold text-[#0D8A7E] dark:text-[#5BA8DF] inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Mobile Verified
                </span>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="tel"
                maxLength={10}
                value={mobile}
                disabled={mobileVerified}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                placeholder="10-digit mobile number"
                className="flex-1 px-3 py-2 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#0B1728] text-xs text-[#202B38] dark:text-slate-100 tabular-nums"
              />
              {!mobileVerified && (
                <button
                  type="button"
                  onClick={handleSendOtp}
                  className="btn-3d-navy px-3.5 py-2 rounded-lg text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                >
                  {otpSent ? 'Resend Test OTP' : 'Send Test OTP'}
                </button>
              )}
            </div>

            {otpSent && !mobileVerified && (
              <div className="space-y-2 pt-1">
                <p className="text-[11px] text-[#0E76BD] dark:text-[#5BA8DF] font-medium">
                  Prototype OTP for testing:{' '}
                  <strong className="font-mono">{PROTOTYPE_OTP_CODE}</strong>
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={6}
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    placeholder="Enter 6-digit OTP"
                    className="flex-1 px-3 py-2 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#0B1728] text-xs font-mono text-[#202B38] dark:text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={handleVerifyOtp}
                    className="btn-3d-teal px-4 py-2 rounded-lg text-white text-xs font-semibold cursor-pointer"
                  >
                    Verify OTP
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Step 2: Yard / Hub Verification Method */}
          <div className="space-y-3">
            <span className="block text-xs font-bold text-[#0E2440] dark:text-white">
              Step 2 · NCR Site Yard / Industrial Hub Verification
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setMethod('invite-code')}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                  method === 'invite-code'
                    ? 'border-[#0E76BD] bg-[#0E76BD]/8 dark:bg-[#0E76BD]/20 text-[#0E2440] dark:text-white'
                    : 'border-[#0E2440]/15 dark:border-slate-700 text-[#202B38]/75 dark:text-slate-300'
                }`}
              >
                <div className="font-semibold text-xs flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-[#0E76BD]" aria-hidden="true" />
                  Yard / Hub Invite Code
                </div>
                <div className="text-[11px] opacity-75 mt-0.5">
                  Instant verification with an active yard/association code
                </div>
              </button>

              <button
                type="button"
                onClick={() => setMethod('admin-approval')}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                  method === 'admin-approval'
                    ? 'border-[#0E76BD] bg-[#0E76BD]/8 dark:bg-[#0E76BD]/20 text-[#0E2440] dark:text-white'
                    : 'border-[#0E2440]/15 dark:border-slate-700 text-[#202B38]/75 dark:text-slate-300'
                }`}
              >
                <div className="font-semibold text-xs flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0D8A7E]" aria-hidden="true" />
                  Request Admin Approval
                </div>
                <div className="text-[11px] opacity-75 mt-0.5">
                  Manual fleet review in Kaamify Admin Dashboard
                </div>
              </button>
            </div>

            {method === 'invite-code' ? (
              <div className="space-y-2">
                <label
                  htmlFor="society-invite-code"
                  className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200"
                >
                  Hub / Yard Invitation Code
                </label>
                <input
                  id="society-invite-code"
                  type="text"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                  placeholder="e.g. IMT-YARD"
                  className="w-full px-3 py-2 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs font-mono uppercase text-[#202B38] dark:text-slate-100"
                />
                <div className="text-[11px] text-[#202B38]/70 dark:text-slate-400">
                  Demo hub invite codes:{' '}
                  {Object.entries(PROTOTYPE_SOCIETY_INVITE_CODES)
                    .map(([code, soc]) => `${code} (${soc.split(',')[0]})`)
                    .join(' · ')}
                </div>
              </div>
            ) : (
              <div>
                <label
                  htmlFor="society-select"
                  className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1"
                >
                  NCR Equipment Yard / Industrial Hub
                </label>
                <select
                  id="society-select"
                  value={societyName}
                  onChange={(e) => setSocietyName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs text-[#202B38] dark:text-slate-100"
                >
                  {COMMUNITY_SOCIETIES.map((soc) => (
                    <option key={soc} value={soc}>
                      {soc}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label
                  htmlFor="public-zone"
                  className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1"
                >
                  Public Dispatch Landmark *
                </label>
                <input
                  id="public-zone"
                  type="text"
                  value={localityZone}
                  onChange={(e) => setLocalityZone(e.target.value)}
                  placeholder="e.g. Yard Gate Weighbridge / Sector 8"
                  className="w-full px-3 py-2 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs text-[#202B38] dark:text-slate-100"
                />
              </div>
              <div>
                <label
                  htmlFor="private-unit"
                  className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1"
                >
                  Plot / Shed No. (Private Only)
                </label>
                <input
                  id="private-unit"
                  type="text"
                  value={privateUnitHint}
                  onChange={(e) => setPrivateUnitHint(e.target.value)}
                  placeholder="Hidden from public listings"
                  className="w-full px-3 py-2 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs text-[#202B38] dark:text-slate-100"
                />
              </div>
            </div>
            <p className="text-[11px] text-[#202B38]/65 dark:text-slate-400">
              Privacy protection: Your exact plot/shed number and direct phone number are never displayed on public machinery cards or detail pages.
            </p>
          </div>

          {error && (
            <p className="text-xs font-medium text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-[#0E2440]/10 dark:border-slate-700">
            <button
              type="button"
              onClick={onClose}
              className="btn-3d-surface px-4 py-2 rounded-xl text-xs font-semibold text-[#0E2440] dark:text-slate-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-3d-teal px-5 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
            >
              {method === 'invite-code'
                ? 'Verify Yard Profile'
                : 'Submit for Admin Approval'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
