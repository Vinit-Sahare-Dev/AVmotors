import React, { useMemo, useState } from 'react';
import { Calculator } from 'lucide-react';
import { calculateEMI, formatINR } from '../lib/format';

interface EmiCalculatorProps {
  vehiclePrice: number;
}

export const EmiCalculator: React.FC<EmiCalculatorProps> = ({ vehiclePrice }) => {
  const defaultDownPayment = Math.round(vehiclePrice * 0.2);
  const [downPayment, setDownPayment] = useState<number>(defaultDownPayment);
  const [interestRate, setInterestRate] = useState<number>(9.5);
  const [tenureMonths, setTenureMonths] = useState<number>(60);

  const clampedDown = Math.min(Math.max(0, downPayment), Math.max(0, vehiclePrice - 50000));
  const loanAmount = Math.max(0, vehiclePrice - clampedDown);

  const { monthlyEmi, totalInterest, totalPayment } = useMemo(
    () => calculateEMI(loanAmount, interestRate, tenureMonths),
    [loanAmount, interestRate, tenureMonths]
  );

  return (
    <section className="rounded-2xl border border-brand-border bg-white p-6 shadow-card">
      <div className="flex items-center gap-2.5 mb-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-goldSoft text-brand-charcoal">
          <Calculator className="h-5 w-5 text-brand-goldHover" />
        </div>
        <div>
          <h3 className="font-display text-lg font-bold text-brand-charcoal">EMI Calculator</h3>
          <p className="text-xs text-brand-muted">Indicative monthly finance estimate</p>
        </div>
      </div>

      <div className="rounded-xl bg-brand-charcoal p-5 text-white mb-6">
        <p className="text-xs uppercase tracking-wider text-white/70">Estimated Monthly EMI</p>
        <p className="mt-1 font-display text-3xl font-bold text-brand-gold">
          {formatINR(monthlyEmi)}
          <span className="text-sm font-normal text-white/75"> / month</span>
        </p>
        <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/15 pt-3 text-xs">
          <div>
            <p className="text-white/60">Loan Amount</p>
            <p className="mt-0.5 font-semibold">{formatINR(loanAmount)}</p>
          </div>
          <div>
            <p className="text-white/60">Total Interest</p>
            <p className="mt-0.5 font-semibold">{formatINR(totalInterest)}</p>
          </div>
          <div>
            <p className="text-white/60">Total Payable</p>
            <p className="mt-0.5 font-semibold">{formatINR(totalPayment)}</p>
          </div>
        </div>
      </div>

      <div className="space-y-5">
        <div>
          <div className="flex items-center justify-between text-sm mb-1.5">
            <label htmlFor="emi-down-payment" className="font-medium text-brand-charcoal">
              Down Payment
            </label>
            <span className="font-semibold text-brand-charcoal">{formatINR(clampedDown)}</span>
          </div>
          <input
            id="emi-down-payment"
            type="range"
            min={0}
            max={Math.max(0, vehiclePrice - 50000)}
            step={25000}
            value={clampedDown}
            onChange={(e) => setDownPayment(Number(e.target.value))}
            className="w-full accent-brand-gold cursor-pointer"
          />
        </div>

        <div>
          <div className="flex items-center justify-between text-sm mb-1.5">
            <label htmlFor="emi-rate" className="font-medium text-brand-charcoal">
              Interest Rate (% p.a.)
            </label>
            <span className="font-semibold text-brand-charcoal">{interestRate.toFixed(1)}%</span>
          </div>
          <input
            id="emi-rate"
            type="range"
            min={7.5}
            max={16}
            step={0.25}
            value={interestRate}
            onChange={(e) => setInterestRate(Number(e.target.value))}
            className="w-full accent-brand-gold cursor-pointer"
          />
        </div>

        <div>
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="font-medium text-brand-charcoal">Loan Tenure</span>
            <span className="font-semibold text-brand-charcoal">{tenureMonths} Months</span>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {[12, 24, 36, 48, 60].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setTenureMonths(m)}
                className={`rounded-lg py-2 text-xs font-semibold transition ${
                  tenureMonths === m
                    ? 'bg-brand-charcoal text-white'
                    : 'border border-brand-border bg-brand-bg text-brand-charcoal hover:bg-slate-200'
                }`}
              >
                {m}m
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="mt-4 text-[11px] text-brand-muted leading-relaxed">
        * Figures shown are indicative estimates for planning. Final loan approval, interest rate, and processing terms depend on partner bank/NBFC eligibility.
      </p>
    </section>
  );
};
