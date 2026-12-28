'use client';

import { useState, useEffect, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import { X, Copy, Check } from 'lucide-react';
import { useToast } from '@/context/ToastContext';
import styles from './WelcomePopup.module.css';

const EXCLUDED_PATH_PREFIXES = ['/admin', '/checkout', '/order-success', '/payment-failed'];
const PROMO_CODE = 'SAVE10';

export default function WelcomePopup() {
  const pathname = usePathname();
  const { showToast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState('offer'); // 'offer' | 'form' | 'success'
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  const isExcludedRoute = EXCLUDED_PATH_PREFIXES.some((prefix) => pathname?.startsWith(prefix));

  const handleClose = useCallback(() => {
    setIsOpen(false);
    try {
      sessionStorage.setItem('khd_welcome_dismissed', '1');
    } catch {}
  }, []);

  useEffect(() => {
    if (isExcludedRoute) return;

    try {
      if (localStorage.getItem('khd_welcome_subscribed') === '1') return;
      if (sessionStorage.getItem('khd_welcome_dismissed') === '1') return;
    } catch {}

    const timer = setTimeout(() => {
      setIsOpen(true);
    }, 800);

    return () => clearTimeout(timer);
  }, [isExcludedRoute]);

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, handleClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/subscribers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        try {
          localStorage.setItem('khd_welcome_subscribed', '1');
        } catch {}
        setStep('success');
      } else {
        setError(data.error || 'Could not subscribe. Please try again.');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyCode = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(PROMO_CODE).catch(() => {});
    }
    setCopied(true);
    showToast({
      title: 'Code copied',
      message: `Use ${PROMO_CODE} at checkout for 10% off`,
      actionLabel: 'View Cart',
      actionHref: '/cart',
    });
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen || isExcludedRoute) {
    return null;
  }

  return (
    <div
      className={styles.overlay}
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-popup-heading"
    >
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className={styles.closeBtn}
          onClick={handleClose}
          aria-label="Close popup"
        >
          <X size={24} strokeWidth={2.2} />
        </button>

        <div className={styles.brandWrap}>
          <img
            src="/logo_transparent.png"
            alt="KH Decotis"
            className={styles.brandLogo}
          />
          <p className={styles.brandTagline}>Style Up Your Space</p>
        </div>

        {step === 'offer' && (
          <>
            <h2 id="welcome-popup-heading" className={styles.heading}>
              Hi, want 10% off?
            </h2>
            <p className={styles.subtext}>
              Be the first to know about exclusive deals and new product drops!
            </p>
            <button
              type="button"
              className={styles.primaryBtn}
              onClick={() => setStep('form')}
            >
              Sign Up
            </button>
            <button
              type="button"
              className={styles.declineBtn}
              onClick={handleClose}
            >
              No thanks, I&apos;ll pay full price
            </button>
          </>
        )}

        {step === 'form' && (
          <>
            <h2 id="welcome-popup-heading" className={styles.heading}>
              Unlock 10% off
            </h2>
            <p className={styles.subtext}>
              Enter your email to get your welcome code and early access to new collections.
            </p>
            <form onSubmit={handleSubmit} className={styles.form}>
              <input
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={styles.input}
                disabled={isSubmitting}
                autoFocus
              />
              {error && <p className={styles.errorText}>{error}</p>}
              <button
                type="submit"
                className={`${styles.primaryBtn} ${styles.formSubmit}`}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Subscribing...' : 'Claim 10% Off'}
              </button>
            </form>
            <button
              type="button"
              className={styles.declineBtn}
              onClick={handleClose}
            >
              No thanks, I&apos;ll pay full price
            </button>
          </>
        )}

        {step === 'success' && (
          <>
            <h2 id="welcome-popup-heading" className={styles.heading}>
              Welcome to KH Decotis!
            </h2>
            <p className={styles.subtext}>
              Apply this code at checkout to enjoy 10% off your order:
            </p>
            <div className={styles.couponBox}>
              <span className={styles.couponCode}>{PROMO_CODE}</span>
              <button type="button" className={styles.copyBtn} onClick={handleCopyCode}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <button
              type="button"
              className={styles.primaryBtn}
              onClick={handleClose}
            >
              Start Shopping
            </button>
          </>
        )}
      </div>
    </div>
  );
}
