import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, AlertCircle, Info, MessageCircle, Scale, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../lib/format';

export const FloatingWidgets: React.FC = () => {
  const { settings, compareIds, clearCompare, toasts, dismissToast } = useStore();
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  const whatsappLink = buildWhatsAppUrl(
    settings.whatsapp_number,
    `Hello ${settings.business_name}, I am browsing your showroom website and would like assistance finding a car.`
  );

  return (
    <>
      {/* Toast Notifications */}
      <div
        aria-live="polite"
        className="fixed right-4 top-20 z-50 flex w-full max-w-sm flex-col gap-2 pointer-events-none px-4 sm:px-0"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg backdrop-blur-sm transition-all ${
              t.type === 'success'
                ? 'border-emerald-200 bg-white text-emerald-950'
                : t.type === 'error'
                ? 'border-rose-200 bg-white text-rose-950'
                : 'border-brand-border bg-white text-brand-charcoal'
            }`}
          >
            {t.type === 'success' && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />}
            {t.type === 'error' && <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 mt-0.5" />}
            {t.type === 'info' && <Info className="h-5 w-5 shrink-0 text-brand-gold mt-0.5" />}
            <p className="flex-1 text-sm font-medium">{t.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="text-slate-400 hover:text-slate-600"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Compare Bar */}
      {!isAdminRoute && compareIds.length > 0 && location.pathname !== '/compare' && (
        <div className="fixed bottom-5 left-1/2 z-40 -translate-x-1/2 flex items-center gap-3 rounded-full border border-brand-gold/40 bg-brand-charcoal px-4 py-2.5 text-white shadow-2xl">
          <Scale className="h-4 w-4 text-brand-gold shrink-0" />
          <span className="text-xs sm:text-sm font-medium whitespace-nowrap">
            {compareIds.length} {compareIds.length === 1 ? 'car' : 'cars'} selected
          </span>
          <Link
            to="/compare"
            className="rounded-full bg-brand-gold px-3.5 py-1 text-xs font-semibold text-brand-charcoal hover:bg-brand-goldHover transition"
          >
            Compare Now
          </Link>
          <button
            type="button"
            onClick={clearCompare}
            className="rounded-full p-1 text-white/70 hover:bg-white/10 hover:text-white"
            aria-label="Clear comparison"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Floating WhatsApp Button */}
      {!isAdminRoute && (
        <a
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp with AV Motors"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-semibold text-white shadow-xl hover:bg-[#20BD5A] active:scale-95 transition"
        >
          <MessageCircle className="h-5 w-5 fill-current" />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>
      )}
    </>
  );
};
