import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import { adminLogin } from '../../lib/api';
import { useStore } from '../../context/StoreContext';
import { BrandLogo } from '../../components/BrandLogo';
import { SeoHead } from '../../components/SeoHead';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { setAdmin, notify } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const profile = await adminLogin(email.trim(), password);
      setAdmin(profile);
      notify('success', `Welcome back, ${profile.full_name}`);
      navigate('/admin');
    } catch (err: any) {
      setError(err?.message || 'Sign-in failed. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-charcoal flex flex-col justify-center px-4 py-12">
      <SeoHead title="Admin Sign In | AV MOTORS" />

      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <BrandLogo variant="light" showTagline />
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-white/75 hover:text-brand-gold transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Website
          </Link>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white p-7 sm:p-8 shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-charcoal text-brand-gold">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-brand-charcoal">
                Dealership Admin Portal
              </h1>
              <p className="text-xs text-brand-muted">Protected access for authorized staff only</p>
            </div>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-brand-charcoal mb-1">
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@avmotors.in"
                className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-semibold text-brand-charcoal mb-1">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-charcoal py-3 text-sm font-semibold text-white hover:bg-brand-charcoalLight disabled:opacity-60 transition"
            >
              {loading ? 'Signing In...' : 'Sign In to Dashboard'}
            </button>
          </form>

          <div className="mt-5 flex items-start gap-2 rounded-xl bg-brand-bg p-3 text-[11px] text-brand-muted">
            <ShieldCheck className="h-4 w-4 text-brand-goldHover shrink-0 mt-0.5" />
            <span>
              Public admin registration is disabled. New staff accounts can only be provisioned by a Super Admin.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
