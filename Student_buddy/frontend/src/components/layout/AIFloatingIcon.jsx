import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, Sparkles } from 'lucide-react';
import AIFloatingChat from './AIFloatingChat';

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

  const [position, setPosition] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [hovered, setHovered] = useState(false);

  const iconElRef = useRef(null);
  const dragRef = useRef({ x: 0, y: 0 });
  const offset = useRef({ x: 0, y: 0 });

  useEffect(() => {
    try {
      const saved = localStorage.getItem('ai-floating-icon-position');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed.x === 'number' && typeof parsed.y === 'number') {
          setPosition(parsed);
        }
      }
    } catch (e) {}
  }, []);

  const persistPosition = useCallback((pos) => {
    try { localStorage.setItem('ai-floating-icon-position', JSON.stringify(pos)); } catch (e) {}
  }, []);

  const startDrag = useCallback((e) => {
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const cur = position || { x: window.innerWidth - 72, y: window.innerHeight - 72 };
    offset.current = { x: clientX - cur.x, y: clientY - cur.y };
    dragRef.current = { x: cur.x, y: cur.y };
    setIsDragging(true);
    if (iconElRef.current) iconElRef.current.style.transform = 'none';
  }, [position]);

  const onMove = useCallback((e) => {
    if (!isDragging || !iconElRef.current) return;
    e.preventDefault();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    let x = clientX - offset.current.x;
    let y = clientY - offset.current.y;
    const iconSize = 56;
    x = Math.max(8, Math.min(window.innerWidth - iconSize - 8, x));
    y = Math.max(8, Math.min(window.innerHeight - iconSize - 8, y));
    dragRef.current = { x, y };
    iconElRef.current.style.transform = `translate(${x - (position?.x ?? 0)}px, ${y - (position?.y ?? 0)}px)`;
  }, [isDragging, position]);

  const endDrag = useCallback(() => {
    if (!isDragging) return;
    setIsDragging(false);
    if (iconElRef.current) iconElRef.current.style.transform = '';
    setPosition(dragRef.current);
    persistPosition(dragRef.current);
  }, [isDragging, persistPosition]);

  useEffect(() => {
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', endDrag);
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', endDrag);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', endDrag);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', endDrag);
    };
  }, [onMove, endDrag]);

  const resetPosition = () => {
    setPosition(null);
    if (iconElRef.current) iconElRef.current.style.transform = '';
    try { localStorage.removeItem('ai-floating-icon-position'); } catch (e) {}
  };

  const openAskAI = () => {
    setIsOpen(false);
    navigateRef.current('/ask');
  };

  const toggleChat = () => setIsOpen((prev) => !prev);

  const defaultStyle = { bottom: '1.25rem', right: '1.25rem' };
  const style = position
    ? { top: position.y, left: position.x, bottom: 'auto', right: 'auto' }
    : defaultStyle;

  return (
    <>
      <div
        ref={iconElRef}
        onMouseDown={(e) => {
          if (e.button !== 0) return;
          e.preventDefault();
          startDrag(e);
        }}
        onTouchStart={(e) => {
          e.preventDefault();
          startDrag(e);
        }}
        onClick={(e) => {
          if (isDragging) return;
          toggleChat();
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleChat();
          }
        }}
        aria-label="Open AI Assistant"
        title={isOpen ? 'Close AI Assistant' : 'Ask AI Assistant'}
        className={`fixed z-[100] rounded-2xl p-1 shadow-xl transition-all duration-200 border border-border will-change-transform ${
          hovered
            ? 'ring-2 ring-terra-400 scale-105 bg-white'
            : 'bg-gradient-to-br from-[#2563EB] to-[#6366F1] shadow-[#2563EB]/30'
        } ${isDragging ? 'cursor-grabbing' : 'cursor-pointer'}`}
        style={style}
      >
        <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-white/10 backdrop-blur-sm overflow-hidden relative">
          <CuteBot className="text-[#2563EB] drop-shadow" size={20} />
          {!hovered && (
            <div className="absolute -right-1 -top-1 w-2.5 h-2.5 rounded-full bg-terra-500 ring-2 ring-white animate-pulse" />
          )}
          {hovered && (
            <div className="absolute inset-0 flex items-center justify-center animate-pulse">
              <Sparkles className="w-4 h-4 text-[#2563EB]" />
            </div>
          )}
        </div>
        <span
          className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 rounded text-[10px] font-semibold text-ink bg-white border border-border shadow-card whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none"
        >
          {isOpen ? 'Close Assistant' : 'Ask AI'}
        </span>
      </div>

      {isOpen && <AIFloatingChat onClose={toggleChat} iconPosition={position || null} onOpenAskAI={openAskAI} />}
    </>
  );
}
