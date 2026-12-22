import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Printer, ShieldAlert, X } from 'lucide-react';
import { BookingRecord, BusinessContactConfig } from '../types/marketplace';
import { calculateInvoiceTotals, formatINR } from '../utils/marketplaceLogic';
import { KaamifyLogo } from './KaamifyLogo';
import { EASE_OUT_SNAPPY, SPRING_MODAL } from './MotionPrimitives';

interface InvoiceModalProps {
  booking: BookingRecord | null;
  contactConfig: BusinessContactConfig;
  onClose: () => void;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({
  booking,
  contactConfig,
  onClose,
}) => {
  const totals = booking ? calculateInvoiceTotals(booking) : null;

  return (
    <AnimatePresence>
      {booking && totals && (
        <motion.div
          key="invoice-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: EASE_OUT_SNAPPY }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#0E2440]/60 dark:bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="invoice-modal-title"
        >
          <motion.div
            key="invoice-dialog"
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={SPRING_MODAL}
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#0F1D32] w-full max-w-2xl rounded-2xl border border-[#0E2440]/15 dark:border-slate-700 shadow-2xl overflow-hidden my-8"
          >
        <div className="px-6 py-4 border-b border-[#0E2440]/10 dark:border-slate-700 flex items-center justify-between gap-4 bg-[#F6FAFD] dark:bg-[#0B1728]">
          <div className="flex items-center gap-3">
            <div className="dark:hidden">
              <KaamifyLogo size="sm" variant="dark" />
            </div>
            <div className="hidden dark:block">
              <KaamifyLogo size="sm" variant="light" />
            </div>
            <div>
              <h2 id="invoice-modal-title" className="text-base font-bold text-[#0E2440] dark:text-white">
                Service Booking Summary &amp; Receipt Preview
              </h2>
              <p className="text-xs text-[#202B38]/65 dark:text-slate-400 font-mono">
                Ref: {booking.referenceCode} · SAC 9985 Prototype Summary
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt modal"
            className="p-1.5 rounded-lg text-[#0E2440]/70 dark:text-slate-300 hover:bg-white dark:hover:bg-[#13233B] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-5 text-sm">
          <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-700/50 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
            <ShieldAlert className="w-4 h-4 text-[#E06D22] dark:text-[#F2985A] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>Prototype Summary Notice:</strong> This receipt documents your Kaamify booking request and fee breakdown. No online card or UPI bank charge has been processed automatically.
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] space-y-1">
              <span className="block font-bold text-[#0E2440] dark:text-slate-200 uppercase tracking-wider text-[10px]">
                Customer Details
              </span>
              <p className="font-semibold text-[#0E2440] dark:text-white">{booking.customerName}</p>
              <p className="text-[#202B38]/75 dark:text-slate-300">{booking.customerMobile} · {booking.customerEmail}</p>
              <p className="text-[#202B38]/75 dark:text-slate-300">
                {booking.address}, {booking.area}, {booking.city} – {booking.pinCode}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] space-y-1">
              <span className="block font-bold text-[#0E2440] dark:text-slate-200 uppercase tracking-wider text-[10px]">
                Service &amp; Specialist
              </span>
              <p className="font-semibold text-[#0E2440] dark:text-white">
                {booking.serviceName} ({booking.serviceOption})
              </p>
              <p className="text-[#202B38]/75 dark:text-slate-300">Specialist: {booking.professionalName}</p>
              <p className="text-[#202B38]/75 dark:text-slate-300 tabular-nums">
                Slot: {booking.preferredDate} · {booking.preferredTimeSlot}
              </p>
            </div>
          </div>

          <div className="border border-[#0E2440]/12 dark:border-slate-700 rounded-xl overflow-hidden">
            <table className="w-full text-xs sm:text-sm">
              <thead className="bg-[#F6FAFD] dark:bg-[#13233B] text-[#0E2440] dark:text-slate-100">
                <tr>
                  <th className="text-left px-4 py-2.5 font-semibold">Line Item</th>
                  <th className="text-right px-4 py-2.5 font-semibold">Amount (INR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0E2440]/10 dark:divide-slate-700/70">
                <tr>
                  <td className="px-4 py-3 text-[#202B38] dark:text-slate-300">
                    Estimated Service Fee ({booking.priceSummary.pricingMethodLabel})
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-[#0E2440] dark:text-white tabular-nums">
                    {totals.baseAmount !== null
                      ? formatINR(totals.baseAmount)
                      : 'Pending Assessment'}
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 text-[#202B38] dark:text-slate-300">
                    Kaamify Platform Convenience Fee (NCR Launch Waiver)
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-[#0E76BD] dark:text-[#5BA8DF] tabular-nums">
                    ₹0
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 text-[#202B38] dark:text-slate-300">
                    {booking.paymentMode === 'upi-token-preview'
                      ? `Optional UPI Reservation Token (${contactConfig.upiPreviewHandle})`
                      : 'Pay-After-Confirmation Mode'}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-[#0E76BD] dark:text-[#5BA8DF] tabular-nums">
                    {totals.upiTokenPreviewAmount > 0
                      ? `${formatINR(totals.upiTokenPreviewAmount)} (Preview)`
                      : '₹0 upfront'}
                  </td>
                </tr>
                <tr className="bg-[#F6FAFD] dark:bg-[#13233B] font-bold">
                  <td className="px-4 py-3 text-[#0E2440] dark:text-white">
                    Estimated Balance on Service Completion
                  </td>
                  <td className="px-4 py-3 text-right text-[#0E2440] dark:text-white tabular-nums">
                    {totals.balanceOnCompletion !== null
                      ? formatINR(totals.balanceOnCompletion)
                      : 'Confirmed after assessment'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <p className="text-[11px] text-[#202B38]/60 dark:text-slate-400">
              Support: {contactConfig.supportEmail} · {contactConfig.supportPhone}
            </p>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-3d-navy px-4 py-2 rounded-xl text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Print / Save PDF</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="btn-3d-surface px-4 py-2 rounded-xl text-xs font-semibold text-[#0E2440] dark:text-slate-100 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
          </div>
        </motion.div>
      </motion.div>
      )}
    </AnimatePresence>
  );
};
