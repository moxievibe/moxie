import React from 'react';
import { CheckCircle2, Info } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const ToastContainer: React.FC = () => {
  const { toasts } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 left-6 z-50 flex flex-col gap-2 max-w-sm pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto px-4 py-3 border flex items-center gap-2.5 text-xs font-medium tracking-wide ${
            toast.type === 'success'
              ? 'bg-[#132D0A] text-[#F1F0F0] border-[#000000]'
              : 'bg-[#000000] text-[#F1F0F0] border-[#132D0A]'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-[#F1F0F0] shrink-0" />
          ) : (
            <Info className="w-4 h-4 text-[#F1F0F0] shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
};
