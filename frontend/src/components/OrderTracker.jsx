import React from 'react';
import { Check, Clock, CreditCard, ChefHat, Truck, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function OrderTracker({ orderStatus, paymentStatus, cancelledBy, cancelReason }) {
  if (orderStatus === 'cancelled') {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 space-y-1 text-rose-800 text-xs">
        <div className="flex items-center space-x-2 font-extrabold text-rose-700">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
          <span>Pesanan berhasil dibatalkan.</span>
        </div>
        {cancelReason && (
          <p className="text-[11px] text-rose-600 font-medium pl-7">
            Alasan: "{cancelReason}"
          </p>
        )}
      </div>
    );
  }

  const steps = [
    { key: 'created', label: 'Pesanan Dibuat', icon: Clock },
    { key: 'payment', label: 'Pembayaran', icon: CreditCard },
    { key: 'verified', label: 'Diverifikasi', icon: CheckCircle2 },
    { key: 'processing', label: 'Diproses Dapur', icon: ChefHat },
    { key: 'shipped', label: 'Siap / Dikirim', icon: Truck },
    { key: 'completed', label: 'Selesai', icon: Check },
  ];

  const getStepIndex = (status, payStatus) => {
    if (status === 'completed') return 5;
    if (status === 'shipped' || status === 'ready_for_shipment') return 4;
    if (status === 'processing') return 3;
    if (payStatus === 'verified' || status === 'verifying') return 2;
    if (status === 'waiting_payment') return 1;
    return 0;
  };

  const currentIndex = getStepIndex(orderStatus, paymentStatus);

  return (
    <div className="w-full py-4 px-2">
      <div className="flex items-center justify-between relative">
        {/* Background Connecting Line */}
        <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-200 -translate-y-1/2 z-0" />
        <div
          className="absolute top-1/2 left-0 h-1 bg-brand-600 -translate-y-1/2 z-0 transition-all duration-500"
          style={{ width: `${(currentIndex / (steps.length - 1)) * 100}%` }}
        />

        {steps.map((step, idx) => {
          const isDone = idx < currentIndex;
          const isCurrent = idx === currentIndex;
          const StepIcon = step.icon;

          return (
            <div key={step.key} className="relative z-10 flex flex-col items-center group">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                  isDone
                    ? 'bg-brand-600 border-brand-600 text-white shadow-md'
                    : isCurrent
                    ? 'bg-white border-brand-600 text-brand-600 ring-4 ring-brand-100 shadow-lg scale-110'
                    : 'bg-white border-slate-300 text-slate-400'
                }`}
              >
                <StepIcon className="w-4 h-4" />
              </div>

              <span
                className={`text-[10px] sm:text-xs font-extrabold mt-2 text-center max-w-[70px] sm:max-w-[90px] leading-tight ${
                  isCurrent ? 'text-brand-700 font-black' : isDone ? 'text-slate-700' : 'text-slate-400'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
