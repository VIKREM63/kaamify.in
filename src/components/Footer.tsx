import React from 'react';
import { SERVICES } from '../data/services';
import { BusinessContactConfig, PageRoute } from '../types/marketplace';
import { DEFAULT_CONTACT_CONFIG } from '../utils/storage';
import { KaamifyLogo } from './KaamifyLogo';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
  contactConfig?: BusinessContactConfig;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  contactConfig = DEFAULT_CONTACT_CONFIG,
}) => {
  const popularSix = SERVICES.filter((s) => s.popular).slice(0, 6);

  return (
    <footer className="bg-[#0E2440] dark:bg-[#050C17] text-white border-t border-[#0E2440] dark:border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <KaamifyLogo variant="light" size="lg" />
            <p className="text-sm text-white/75 leading-relaxed max-w-xs">
              Kaamify helps customers across Delhi NCR discover skilled professionals, compare transparent pricing, and submit service requests in one place.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'home' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'services' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Explore Services
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'professionals' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Find Professionals
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'rentals' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Self Help (Rent &amp; Buy)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'how-it-works' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  How It Works
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'about' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'survey' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Survey
                </button>
              </li>
            </ul>
          </div>

          {/* Service Categories */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Service Categories</h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              {popularSix.map((svc) => (
                <li key={svc.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'service-detail', slug: svc.slug })}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    {svc.shortName}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'services' })}
                  className="text-[#F2985A] hover:text-white font-medium transition-colors cursor-pointer"
                >
                  View All {SERVICES.length} Services →
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Placeholders & Legal */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-white">Contact &amp; Legal</h3>
            <div className="space-y-2 text-sm text-white/75">
              <p>
                <span className="text-white/50 block text-xs">Service Region</span>
                Delhi NCR, India
              </p>
              <p>
                <span className="text-white/50 block text-xs">Support Email</span>
                {contactConfig.supportEmail}
              </p>
              <p>
                <span className="text-white/50 block text-xs">Customer Helpline</span>
                {contactConfig.supportPhone}
              </p>
              <p>
                <span className="text-white/50 block text-xs">Regional Office</span>
                {contactConfig.officeAddress}
              </p>
            </div>
            <div className="pt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-white/70">
              <button
                type="button"
                onClick={() => onNavigate({ name: 'contact' })}
                className="hover:text-white underline-offset-4 hover:underline cursor-pointer"
              >
                Contact Form
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'privacy' })}
                className="hover:text-white underline-offset-4 hover:underline cursor-pointer"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'terms' })}
                className="hover:text-white underline-offset-4 hover:underline cursor-pointer"
              >
                Terms &amp; Conditions
              </button>
            </div>
            <div className="pt-1 flex items-center gap-4 text-xs text-white/60">
              <a
                href="#social-instagram"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate({ name: 'contact' });
                }}
                className="hover:text-white transition-colors"
              >
                Instagram [Placeholder]
              </a>
              <a
                href="#social-linkedin"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate({ name: 'contact' });
                }}
                className="hover:text-white transition-colors"
              >
                LinkedIn [Placeholder]
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/65">
          <p>© {new Date().getFullYear()} Kaamify. Every Service. One Platform.</p>
          <p className="sm:pr-44">Demo profiles, sample reviews, and local browser storage are used for demonstration.</p>
        </div>
      </div>
    </footer>
  );
};
