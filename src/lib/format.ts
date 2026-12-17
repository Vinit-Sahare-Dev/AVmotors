export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

export function formatNumberIN(num: number): string {
  return new Intl.NumberFormat('en-IN').format(num || 0);
}

export function formatKm(km: number): string {
  return `${formatNumberIN(km)} km`;
}

export function formatLakhsShort(amount: number): string {
  const lakhs = amount / 100000;
  return `₹${lakhs.toFixed(2)} Lakh`;
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isTodayOrFuture(dateStr: string): boolean {
  if (!dateStr) return false;
  return dateStr >= getTodayIsoDate();
}

export function calculateEMI(principal: number, annualInterestRate: number, tenureMonths: number): {
  monthlyEmi: number;
  totalInterest: number;
  totalPayment: number;
} {
  if (principal <= 0 || tenureMonths <= 0) {
    return { monthlyEmi: 0, totalInterest: 0, totalPayment: 0 };
  }
  const monthlyRate = annualInterestRate / 12 / 100;
  if (monthlyRate <= 0) {
    const monthlyEmi = Math.round(principal / tenureMonths);
    return { monthlyEmi, totalInterest: 0, totalPayment: principal };
  }
  const factor = Math.pow(1 + monthlyRate, tenureMonths);
  const emi = (principal * monthlyRate * factor) / (factor - 1);
  const monthlyEmi = Math.round(emi);
  const totalPayment = monthlyEmi * tenureMonths;
  const totalInterest = Math.max(0, totalPayment - principal);
  return { monthlyEmi, totalInterest, totalPayment };
}

export function buildWhatsAppUrl(whatsappNumber: string, message: string): string {
  const digits = (whatsappNumber || '919820045120').replace(/[^\d]/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildTelUrl(phone: string): string {
  const cleaned = (phone || '+919820045120').replace(/[^\d+]/g, '');
  return `tel:${cleaned}`;
}

export function getVehicleDisplayTitle(v: {
  manufacturing_year: number;
  brand: string;
  model: string;
  variant?: string;
}): string {
  return `${v.manufacturing_year} ${v.brand} ${v.model}${v.variant ? ` ${v.variant}` : ''}`.trim();
}

export function getPrimaryImage(images?: { image_url: string; is_primary?: boolean }[]): string {
  if (!images || images.length === 0) return '/images/cars/hyundai-creta.jpg';
  const primary = images.find((img) => img.is_primary) || images[0];
  return primary.image_url;
}
