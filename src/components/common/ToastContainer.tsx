import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  CheckCircle,
  AlertCircle,
  Info,
  AlertTriangle,
  X
} from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useApp();

  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-md w-full pointer-events-none">
      {toasts.map(toast => {
        let bg = 'bg-stone-900 text-white';
        let Icon = Info;
        let border = 'border-stone-800';

        if (toast.type === 'success') {
          bg = 'bg-emerald-950 text-emerald-100';
          border = 'border-emerald-800';
          Icon = CheckCircle;
        } else if (toast.type === 'error') {
          bg = 'bg-rose-950 text-rose-100';
          border = 'border-rose-800';
          Icon = AlertCircle;
        } else if (toast.type === 'warning') {
          bg = 'bg-amber-950 text-amber-100';
          border = 'border-amber-800';
          Icon = AlertTriangle;
        }

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl border shadow-xl ${bg} ${border} transition-all transform translate-y-0`}
          >
            <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div className="flex-1 text-sm font-medium leading-relaxed">
              {toast.message}
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="opacity-70 hover:opacity-100 p-1 rounded-lg transition-opacity"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
