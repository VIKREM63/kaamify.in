import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Edit3,
  FileText,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import {
  BusinessContactConfig,
  PageRoute,
} from '../types/marketplace';
import { SERVICE_GROUP_META, SERVICES } from '../data/services';
import { DEFAULT_CONTACT_CONFIG } from '../utils/storage';

/* HOW IT WORKS PAGE */
export const HowItWorksPage: React.FC<{ onNavigate: (route: PageRoute) => void }> = ({
  onNavigate,
}) => {
  return (
    <div className="bg-[#F6FAFD] dark:bg-[#091526] min-h-screen py-12 lg:py-16 transition-colors">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold tracking-wider text-[#0E76BD] dark:text-[#5BA8DF] mb-2">
            HOW KAAMIFY WORKS
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#0E2440] dark:text-white mb-3">
            From Discovery to Request in Four Simple Steps
          </h1>
          <p className="text-base text-[#202B38]/80 dark:text-slate-300 leading-relaxed">
            Kaamify helps people find the right professional for the service they need, without unnecessary searching and confusion.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {[
            {
              step: 'STEP 1',
              title: 'Choose Your Service or Ask AI',
              desc: `Pick from ${SERVICES.length} services across ${SERVICE_GROUP_META.length} categories—or describe your need to the Kaamify AI Concierge to get instant category and specialist matches.`,
              icon: Sparkles,
            },
            {
              step: 'STEP 2',
              title: 'Explore Professionals',
              desc: 'Filter service categories and Delhi NCR professionals by PIN zone, distance, experience, availability, and transparent starting prices.',
              icon: Compass,
            },
            {
              step: 'STEP 3',
              title: 'Compare Profiles & Ratings',
              desc: 'Inspect each profile’s exact services offered, multi-metric ratings, open time slots, and pricing breakdown before deciding.',
              icon: UserCheck,
            },
            {
              step: 'STEP 4',
              title: 'Request Your Booking',
              desc: 'Walk through our structured 8-step request flow with PIN lookup and slot conflict protection. Requests start as Pending Confirmation.',
              icon: FileText,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="card-3d rounded-2xl p-6 sm:p-8"
              >
                <div className="icon-3d w-11 h-11 rounded-xl text-[#0E76BD] dark:text-[#5BA8DF] flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <span className="text-xs font-mono font-semibold text-[#E06D22] dark:text-[#F2985A]">
                  {item.step}
                </span>
                <h2 className="text-xl font-bold text-[#0E2440] dark:text-white mt-1 mb-2">
                  {item.title}
                </h2>
                <p className="text-sm text-[#202B38]/80 dark:text-slate-300 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>

        <div className="bg-[#0E2440] dark:bg-[#0F1D32] dark:border dark:border-slate-700/80 text-white rounded-2xl p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-xl">
          <div>
            <h2 className="text-xl font-bold text-white mb-1">
              Ready to browse services?
            </h2>
            <p className="text-sm text-white/75 dark:text-slate-300">
              Compare categories or go straight to requesting a booking.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate({ name: 'services' })}
              className="btn-3d-amber px-5 py-2.5 rounded-xl text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Explore Services</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ name: 'book' })}
              className="btn-3d-surface px-5 py-2.5 rounded-xl text-[#0E2440] dark:text-slate-100 text-sm font-semibold cursor-pointer"
            >
              Book a Service
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ABOUT PAGE */
export const AboutPage: React.FC<{ onNavigate: (route: PageRoute) => void }> = ({
  onNavigate,
}) => {
  return (
    <div className="bg-[#F6FAFD] dark:bg-[#091526] min-h-screen py-12 lg:py-16 transition-colors">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-[#0E76BD] dark:text-[#5BA8DF] mb-2">
            ABOUT KAAMIFY
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#0E2440] dark:text-white mb-4">
            Every Service. One Platform.
          </h1>
          <p className="text-base sm:text-lg text-[#202B38]/80 dark:text-slate-300 leading-relaxed">
            Kaamify is a Delhi NCR service marketplace platform built to simplify how households and individuals discover skilled professionals across everyday and occasion-based needs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="card-3d rounded-2xl p-6 sm:p-8">
            <h2 className="text-xl font-bold text-[#0E2440] dark:text-white mb-3">Our Story</h2>
            <p className="text-sm text-[#202B38]/80 dark:text-slate-300 leading-relaxed">
              Finding a reliable driver for an early flight, a private cook for a family dinner, or a tech helper for a home Wi-Fi setup often means relying on scattered phone numbers and unclear pricing. Kaamify brings these services into one structured platform so middle-class families can compare options comfortably.
            </p>
          </section>

          <section className="card-3d rounded-2xl p-6 sm:p-8 space-y-5">
            <div>
              <h2 className="text-xl font-bold text-[#0E2440] dark:text-white mb-2">Our Mission</h2>
              <p className="text-sm text-[#202B38]/80 dark:text-slate-300 leading-relaxed">
                To make finding and accessing professional services easier, more convenient and more affordable for more people.
              </p>
            </div>
            <div className="pt-4 border-t border-[#0E2440]/8 dark:border-slate-700/80">
              <h2 className="text-xl font-bold text-[#0E2440] dark:text-white mb-2">Our Vision</h2>
              <p className="text-sm text-[#202B38]/80 dark:text-slate-300 leading-relaxed">
                To become a convenient platform where customers can discover the right professional for different needs.
              </p>
            </div>
          </section>
        </div>

        <section className="card-3d rounded-2xl p-6 sm:p-8">
          <h2 className="text-xl font-bold text-[#0E2440] dark:text-white mb-6">Our Values</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                title: 'Pricing Clarity',
                desc: 'Show starting rates and pricing methods upfront, and mark assessment-based requests honestly.',
              },
              {
                title: 'Practical Accessibility',
                desc: 'Make skilled lifestyle and household help approachable for everyday budgets.',
              },
              {
                title: 'Honest Representation',
                desc: 'Present demonstration content clearly without inflated claims or fake verification badges.',
              },
              {
                title: 'Respect for Time',
                desc: 'Reduce back-and-forth searching with AI matching, PIN-code checks, and clear availability windows.',
              },
            ].map((val) => (
              <div key={val.title}>
                <h3 className="text-base font-bold text-[#0E2440] dark:text-white mb-1.5">
                  {val.title}
                </h3>
                <p className="text-sm text-[#202B38]/75 dark:text-slate-300 leading-relaxed">{val.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate({ name: 'services' })}
            className="btn-3d-navy px-5 py-2.5 rounded-xl text-white text-sm font-semibold cursor-pointer"
          >
            Explore Services
          </button>
        </div>
      </div>
    </div>
  );
};

/* CONTACT PAGE WITH EDITABLE BUSINESS CONTACT CONFIG */
export const ContactPage: React.FC<{
  contactConfig: BusinessContactConfig;
  onUpdateContactConfig: (next: BusinessContactConfig) => void;
  onSubmitContactMessage: (msg: {
    id: string;
    name: string;
    email: string;
    subject: string;
    message: string;
  }) => Promise<void>;
}> = ({ contactConfig, onUpdateContactConfig, onSubmitContactMessage }) => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const [editingInfo, setEditingInfo] = useState(false);
  const [draftConfig, setDraftConfig] = useState(contactConfig);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (form.name.trim().length < 2) nextErrors.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      nextErrors.email = 'Please enter a valid email address.';
    if (form.subject.trim().length < 3)
      nextErrors.subject = 'Please enter a subject.';
    if (form.message.trim().length < 10)
      nextErrors.message = 'Please enter a message (at least 10 characters).';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    await onSubmitContactMessage({
      id: `msg-${Date.now()}`,
      name: form.name.trim(),
      email: form.email.trim(),
      subject: form.subject.trim(),
      message: form.message.trim(),
    });
    setErrors({});
    setSent(true);
  };

  return (
    <div className="bg-[#F6FAFD] dark:bg-[#091526] min-h-screen py-12 lg:py-16 transition-colors">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold tracking-wider text-[#0D8A7E] dark:text-[#5BA8DF] mb-2">
            GET IN TOUCH
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#0E2440] dark:text-white mb-2">
            Contact Kaamify
          </h1>
          <p className="text-sm sm:text-base text-[#202B38]/75 dark:text-slate-300">
            Send feedback, startup partnership questions, or Delhi NCR service inquiries using the form below.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 card-3d rounded-2xl p-6 sm:p-8">
            {sent ? (
              <div className="py-8 text-center space-y-3">
                <div className="w-12 h-12 rounded-xl bg-[#0D8A7E]/15 text-[#0D8A7E] dark:text-[#5BA8DF] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                </div>
                <h2 className="text-xl font-bold text-[#0E2440] dark:text-white">
                  Message Received
                </h2>
                <p className="text-sm text-[#202B38]/75 dark:text-slate-300 max-w-md mx-auto">
                  Thank you, {form.name}. Your inquiry has been recorded cleanly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setForm({ name: '', email: '', subject: '', message: '' });
                  }}
                  className="btn-3d-navy mt-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
                <div>
                  <label htmlFor="c-name" className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1">
                    Name *
                  </label>
                  <input
                    id="c-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-sm text-[#202B38] dark:text-slate-100"
                  />
                  {errors.name && (
                    <p className="text-xs text-red-600 dark:text-red-400 mt-1" role="alert">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="c-email" className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1">
                    Email *
                  </label>
                  <input
                    id="c-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-sm text-[#202B38] dark:text-slate-100"
                  />
                  {errors.email && (
                    <p className="text-xs text-red-600 dark:text-red-400 mt-1" role="alert">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="c-subject" className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1">
                    Subject *
                  </label>
                  <input
                    id="c-subject"
                    type="text"
                    value={form.subject}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, subject: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-sm text-[#202B38] dark:text-slate-100"
                  />
                  {errors.subject && (
                    <p className="text-xs text-red-600 dark:text-red-400 mt-1" role="alert">
                      {errors.subject}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="c-message" className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1">
                    Message *
                  </label>
                  <textarea
                    id="c-message"
                    rows={4}
                    value={form.message}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, message: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-sm text-[#202B38] dark:text-slate-100"
                  />
                  {errors.message && (
                    <p className="text-xs text-red-600 dark:text-red-400 mt-1" role="alert">
                      {errors.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="btn-3d-navy px-6 py-3 rounded-xl text-white text-sm font-semibold cursor-pointer"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>

          <aside className="lg:col-span-5 card-3d rounded-2xl p-6 sm:p-8 space-y-5 h-fit">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#0E2440] dark:text-white">
                Business Contact Channels
              </h2>
              <button
                type="button"
                onClick={() => {
                  setDraftConfig(contactConfig);
                  setEditingInfo((v) => !v);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E76BD] dark:text-[#5BA8DF] hover:text-[#0E2440] dark:hover:text-white cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{editingInfo ? 'Close' : 'Configure'}</span>
              </button>
            </div>

            {editingInfo ? (
              <div className="space-y-3 text-xs">
                <div>
                  <label htmlFor="cfg-email" className="block font-semibold text-[#0E2440] dark:text-slate-200 mb-1">
                    Support Email
                  </label>
                  <input
                    id="cfg-email"
                    type="email"
                    value={draftConfig.supportEmail}
                    onChange={(e) =>
                      setDraftConfig((p) => ({ ...p, supportEmail: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-[#202B38] dark:text-slate-100"
                  />
                </div>
                <div>
                  <label htmlFor="cfg-phone" className="block font-semibold text-[#0E2440] dark:text-slate-200 mb-1">
                    Support Phone
                  </label>
                  <input
                    id="cfg-phone"
                    type="text"
                    value={draftConfig.supportPhone}
                    onChange={(e) =>
                      setDraftConfig((p) => ({ ...p, supportPhone: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-[#202B38] dark:text-slate-100"
                  />
                </div>
                <div>
                  <label htmlFor="cfg-wa" className="block font-semibold text-[#0E2440] dark:text-slate-200 mb-1">
                    WhatsApp Alert Number
                  </label>
                  <input
                    id="cfg-wa"
                    type="text"
                    value={draftConfig.whatsappNumber}
                    onChange={(e) =>
                      setDraftConfig((p) => ({ ...p, whatsappNumber: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-[#202B38] dark:text-slate-100"
                  />
                </div>
                <div>
                  <label htmlFor="cfg-addr" className="block font-semibold text-[#0E2440] dark:text-slate-200 mb-1">
                    Delhi NCR Office Address
                  </label>
                  <input
                    id="cfg-addr"
                    type="text"
                    value={draftConfig.officeAddress}
                    onChange={(e) =>
                      setDraftConfig((p) => ({ ...p, officeAddress: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-[#202B38] dark:text-slate-100"
                  />
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateContactConfig(draftConfig);
                      setEditingInfo(false);
                    }}
                    className="btn-3d-navy px-4 py-2 rounded-xl text-white font-semibold cursor-pointer"
                  >
                    Save Channels
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftConfig(DEFAULT_CONTACT_CONFIG);
                      onUpdateContactConfig(DEFAULT_CONTACT_CONFIG);
                      setEditingInfo(false);
                    }}
                    className="btn-3d-surface px-3 py-2 rounded-xl text-[#0E2440] dark:text-slate-100 font-semibold cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4 text-sm">
                <div>
                  <span className="block text-xs text-[#202B38]/60 dark:text-slate-400">Active Service Region</span>
                  <span className="font-semibold text-[#0E2440] dark:text-white">Delhi NCR, India</span>
                </div>
                <div>
                  <span className="block text-xs text-[#202B38]/60 dark:text-slate-400">Support Email</span>
                  <span className="font-medium text-[#0E76BD] dark:text-[#5BA8DF]">{contactConfig.supportEmail}</span>
                </div>
                <div>
                  <span className="block text-xs text-[#202B38]/60 dark:text-slate-400">Customer Helpline</span>
                  <span className="font-medium text-[#0E2440] dark:text-white tabular-nums">
                    {contactConfig.supportPhone}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-[#202B38]/60 dark:text-slate-400">Regional Office</span>
                  <span className="text-[#202B38]/85 dark:text-slate-300">{contactConfig.officeAddress}</span>
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
};

/* LEGAL PAGES */
export const LegalPage: React.FC<{ type: 'privacy' | 'terms' }> = ({ type }) => {
  return (
    <div className="bg-[#F6FAFD] dark:bg-[#091526] min-h-screen py-12 lg:py-16 transition-colors">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="card-3d rounded-2xl p-6 sm:p-10 space-y-5">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0E2440] dark:text-white">
            {type === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
          </h1>
          <p className="text-sm text-[#202B38]/80 dark:text-slate-300 leading-relaxed">
            {type === 'privacy'
              ? 'When signed in with Email/Password or Google, Kaamify securely stores your bookings, saved services and professionals, Delhi NCR addresses, and AI/search history in Google Cloud Firestore with strict owner-only access rules.'
              : 'Kaamify connects customers in Delhi NCR with service professionals. Displayed starter professional profiles are demonstration samples. Booking requests start in Pending Confirmation status and no automatic bank charges are processed.'}
          </p>
        </div>
      </div>
    </div>
  );
};
