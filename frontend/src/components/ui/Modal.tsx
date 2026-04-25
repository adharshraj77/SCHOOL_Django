import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  maxWidth?: string;
  footer?: ReactNode;
}

export default function Modal({ isOpen, onClose, title, subtitle, children, maxWidth = '540px', footer }: ModalProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="modal-overlay" onClick={onClose}>
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.2 }}
            className="modal-box"
            style={{ maxWidth }}
            onClick={e => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h3 className="modal-title">{title}</h3>
                {subtitle && <p style={{ fontSize:'0.8rem', color:'var(--txt-secondary)', marginTop:'0.2rem' }}>{subtitle}</p>}
              </div>
              <button
                onClick={onClose}
                style={{ background:'var(--bg-hover)', border:'1px solid var(--border)', borderRadius:'0.5rem', padding:'0.375rem', color:'var(--txt-muted)', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}
                onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.color='var(--txt-primary)'}
                onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.color='var(--txt-muted)'}
              >
                <X size={16} />
              </button>
            </div>

            <div>{children}</div>

            {footer && (
              <div style={{ display:'flex', justifyContent:'flex-end', gap:'0.75rem', marginTop:'1.5rem', paddingTop:'1rem', borderTop:'1px solid var(--border)' }}>
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
