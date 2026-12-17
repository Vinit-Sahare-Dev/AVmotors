import React from 'react';
import { useStore } from '../context/StoreContext';
import { SeoHead } from '../components/SeoHead';

export const PrivacyPolicyPage: React.FC = () => {
  const { settings } = useStore();
  return (
    <div className="bg-brand-bg min-h-screen py-14">
      <SeoHead title={`Privacy Policy | ${settings.business_name}`} />
      <div className="container-showroom max-w-3xl rounded-2xl border border-brand-border bg-white p-8 sm:p-10 shadow-card space-y-5">
        <h1 className="font-display text-3xl font-bold text-brand-charcoal">Privacy Policy</h1>
        <p className="text-sm text-brand-muted leading-relaxed">
          {settings.business_name} respects your privacy and handles customer enquiry, test-drive booking, and sell-your-car submission data solely to respond to your dealership requests and arrange vehicle inspections or consultations.
        </p>
        <h2 className="font-display text-lg font-bold text-brand-charcoal">Information We Collect</h2>
        <p className="text-sm text-brand-muted leading-relaxed">
          When you submit an enquiry, request a test drive, or submit vehicle details to sell your car, we collect your name, phone number, optional email, and vehicle details/photographs you choose to share.
        </p>
        <h2 className="font-display text-lg font-bold text-brand-charcoal">Data Protection & Access</h2>
        <p className="text-sm text-brand-muted leading-relaxed">
          Customer records are accessible only to authorized {settings.business_name} dealership personnel. We do not sell customer contact information to third-party marketing lists. For deletion or update requests, contact {settings.email}.
        </p>
      </div>
    </div>
  );
};

export const TermsPage: React.FC = () => {
  const { settings } = useStore();
  return (
    <div className="bg-brand-bg min-h-screen py-14">
      <SeoHead title={`Terms & Conditions | ${settings.business_name}`} />
      <div className="container-showroom max-w-3xl rounded-2xl border border-brand-border bg-white p-8 sm:p-10 shadow-card space-y-5">
        <h1 className="font-display text-3xl font-bold text-brand-charcoal">Terms & Conditions</h1>
        <p className="text-sm text-brand-muted leading-relaxed">
          All vehicle listings on {settings.business_name} are subject to prior sale and physical verification at our showroom ({settings.address}).
        </p>
        <h2 className="font-display text-lg font-bold text-brand-charcoal">Test-Drive & Sell Requests</h2>
        <p className="text-sm text-brand-muted leading-relaxed">
          Online test-drive bookings represent a scheduling request and are confirmed only upon approval by our showroom team. Valid driving licence verification is required prior to road test drives. Submissions on the Sell Your Car page do not constitute an automatic valuation or purchase commitment.
        </p>
        <h2 className="font-display text-lg font-bold text-brand-charcoal">Pricing & EMI Estimates</h2>
        <p className="text-sm text-brand-muted leading-relaxed">
          EMI calculator figures are indicative planning estimates. Final financing terms, RTO transfer fees, and insurance renewals are confirmed in writing at the time of purchase.
        </p>
      </div>
    </div>
  );
};
