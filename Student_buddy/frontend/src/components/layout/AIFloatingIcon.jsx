import { useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

const CuteBot = ({ className = '', size = 22 }) => (
  <svg
    className={className}
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="AI Assistant"
  >
    <rect x="10" y="13" width="28" height="20" rx="11" fill="#0F172A" opacity="0.10" />
    <rect x="10" y="12" width="28" height="20" rx="11" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
    <rect x="14" y="16" width="20" height="12" rx="6" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1" />
    <circle cx="20" cy="21" r="2" fill="#1E293B" />
    <circle cx="28" cy="21" r="2" fill="#1E293B" />
    <circle cx="19.5" cy="20.5" r="0.6" fill="#FFFFFF" />
    <circle cx="27.5" cy="20.5" r="0.6" fill="#FFFFFF" />
    <path d="M20 27 Q24 29 28 27" stroke="#1E293B" strokeWidth="1.6" strokeLinecap="round" fill="none" />
    <path d="M18 13 Q15 6 16 4" stroke="#CBD5E1" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    <path d="M30 13 Q33 6 32 4" stroke="#CBD5E1" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    <circle cx="16" cy="4" r="1.4" fill="#6366F1" stroke="#FFFFFF" strokeWidth="1" />
    <circle cx="32" cy="4" r="1.4" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1" />
    <circle cx="17" cy="24" r="1.6" fill="#FBCFE8" opacity="0.9" />
    <circle cx="31" cy="24" r="1.6" fill="#BFDBFE" opacity="0.9" />
  </svg>
);

export default function AIFloatingIcon() {
  const navigate = useNavigate();
  const navigateRef = useRef(navigate);
  navigateRef.current = navigate;

  const openAskAI = useCallback(() => navigateRef.current('/ask'), []);

  return (
    <>
      <button
        type="button"
        onClick={openAskAI}
        aria-label="Open Ask AI"
        title="Open Ask AI"
        className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] right-4 z-30 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-gradient-to-br from-blue-700 to-indigo-700 text-white shadow-lg shadow-blue-900/20 transition duration-200 hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-300 sm:bottom-6 sm:right-6"
      >
        <span className="pointer-events-none absolute inset-1 rounded-[0.8rem] border border-white/20" />
        <CuteBot className="relative drop-shadow-sm" size={34} />
        <Sparkles aria-hidden="true" className="absolute -right-1 -top-1 h-5 w-5 rounded-full bg-white p-0.5 text-indigo-600 shadow-sm" />
        <span className="pointer-events-none absolute bottom-[calc(100%+0.55rem)] right-0 whitespace-nowrap rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100">
          Ask AI
        </span>
      </button>
    </>
  );
}
