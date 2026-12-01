import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

/**
 * A desktop-style right-click menu.
 * items: Array<{ label, icon?, onSelect?, disabled?, checked?, hint? } | { separator: true } | { heading }>
 */
export default function ContextMenu({ x, y, items, onClose }) {
  const ref = useRef(null);
  const [pos, setPos] = useState({ left: x, top: y });

  // Keep the menu inside the viewport.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const { width, height } = el.getBoundingClientRect();
    const margin = 8;
    setPos({
      left: Math.max(margin, Math.min(x, window.innerWidth - width - margin)),
      top: Math.max(margin, Math.min(y, window.innerHeight - height - margin)),
    });
  }, [x, y]);

  useEffect(() => {
    ref.current?.querySelector('button:not([disabled])')?.focus({ preventScroll: true });

    const onPointerDown = (e) => {
      if (!ref.current?.contains(e.target)) onClose();
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      const buttons = [...(ref.current?.querySelectorAll('button:not([disabled])') ?? [])];
      if (!buttons.length) return;
      const index = buttons.indexOf(document.activeElement);
      const next = e.key === 'ArrowDown' ? index + 1 : index - 1;
      buttons[(next + buttons.length) % buttons.length].focus();
    };

    window.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onClose);
    window.addEventListener('blur', onClose);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onClose);
      window.removeEventListener('blur', onClose);
    };
  }, [onClose]);

  return (
    <motion.div
      ref={ref}
      role="menu"
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.1 }}
      style={{ left: pos.left, top: pos.top, transformOrigin: 'top left' }}
      className="fixed z-50 min-w-56 py-1.5 px-1.5 rounded-xl bg-neutral-900/80 backdrop-blur-md border border-white/10 shadow-xl shadow-black/40 text-sm select-none"
      onContextMenu={(e) => e.preventDefault()}
    >
      {items.map((item, i) => {
        if (item.separator) return <div key={i} role="separator" className="my-1 mx-2 h-px bg-white/10" />;
        if (item.heading) {
          return (
            <p key={i} className="px-2.5 pt-1.5 pb-1 text-xs uppercase tracking-wide text-neutral-400 truncate max-w-64">
              {item.heading}
            </p>
          );
        }
        const Icon = item.icon;
        return (
          <button
            key={i}
            type="button"
            role={item.checked === undefined ? 'menuitem' : 'menuitemcheckbox'}
            aria-checked={item.checked}
            disabled={item.disabled}
            className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-left outline-none hover:bg-white/10 focus-visible:bg-white/10 disabled:opacity-40 disabled:hover:bg-transparent"
            onClick={() => {
              onClose();
              item.onSelect?.();
            }}
          >
            <span className="w-4 h-4 flex items-center justify-center shrink-0">
              {item.checked ? <Check size={14} className="stroke-pink-400" /> : Icon ? <Icon size={15} className="stroke-purple-300" /> : null}
            </span>
            <span className="flex-1">{item.label}</span>
            {item.hint && <span className="text-xs text-neutral-500">{item.hint}</span>}
          </button>
        );
      })}
    </motion.div>
  );
}
