'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Mail, Phone, MessageCircle, MapPin } from 'lucide-react';
import styles from './Footer.module.css';
import { ACTIVE_CATEGORIES } from '@/lib/categories';

export default function Footer() {
  const pathname = usePathname();
  const [email, setEmail] = useState('');
  const [subStatus, setSubStatus] = useState(null); // 'loading' | 'success' | 'error'
  const [subMessage, setSubMessage] = useState('');

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setSubStatus('error');
      setSubMessage('Please enter a valid email address.');
      return;
    }

    setSubStatus('loading');
    setSubMessage('');

    try {
      const res = await fetch('/api/subscribers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setSubStatus('success');
        setSubMessage(data.message || 'Successfully subscribed!');
        setEmail('');
      } else {
        setSubStatus('error');
        setSubMessage(data.error || 'Something went wrong.');
      }
    } catch (err) {
      console.error('Subscribe error:', err);
      setSubStatus('error');
      setSubMessage('Network error. Please try again.');
    }
  };

  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.topBar}>
          <h2 className={styles.topTitle}>Come Say Hi, IRL</h2>
          <p className={styles.topText}>
            Experience our premium bedsheets, comforters, and blankets in person at our Vadodara store.
          </p>
          <Link href="/contact" className={styles.storeBtn}>
            Find Our Store
          </Link>
        </div>

        <div className={styles.mainGrid}>
          <div>
            <h3 className={styles.colHeading}>Shop</h3>
            <ul className={styles.linkList}>
              {ACTIVE_CATEGORIES.map((category) => (
                <li key={category.slug}>
                  <Link href={`/category/${category.slug}`} className={styles.link}>
                    {category.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/shop" className={styles.link}>All Products</Link>
              </li>
              <li>
                <Link href="/categories" className={styles.link}>Collections</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className={styles.colHeading}>About</h3>
            <ul className={styles.linkList}>
              <li>
                <Link href="/about" className={styles.link}>About Us</Link>
              </li>
              <li>
                <Link href="/about" className={styles.link}>Reviews</Link>
              </li>
              <li>
                <Link href="/contact" className={styles.link}>Our Store</Link>
              </li>
              <li>
                <Link href="/search" className={styles.link}>Search Catalog</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className={styles.colHeading}>Need Help?</h3>
            <ul className={styles.linkList}>
              <li>
                <Link href="/shipping" className={styles.link}>Shipping Policy</Link>
              </li>
              <li>
                <Link href="/returns" className={styles.link}>Returns &amp; Refunds</Link>
              </li>
              <li>
                <Link href="/orders" className={styles.link}>Track Order</Link>
              </li>
              <li>
                <Link href="/cart" className={styles.link}>My Cart</Link>
              </li>
              <li>
                <Link href="/wishlist" className={styles.link}>Wishlist</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className={styles.colHeading}>Get In Touch</h3>
            <ul className={styles.linkList}>
              <li>
                <Link href="/contact" className={styles.link}>Contact Us</Link>
              </li>
              <li>
                <a
                  href="https://wa.me/919016816907"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.link}
                >
                  WhatsApp Support
                </a>
              </li>
              <li>
                <a href="tel:9016816907" className={styles.link}>
                  +91 90168 16907
                </a>
              </li>
              <li>
                <a href="mailto:info@khdecotis.com" className={styles.link}>
                  info@khdecotis.com
                </a>
              </li>
            </ul>
          </div>

          <div className={styles.newsletterCol}>
            <h3 className={styles.newsletterHeading}>Get on the List</h3>
            <p className={styles.newsletterSub}>
              Sign up to know when we launch new products.
            </p>
            <form className={styles.newsletterForm} onSubmit={handleSubscribe}>
              <input
                type="email"
                placeholder="Email"
                aria-label="Email address"
                className={styles.input}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={subStatus === 'loading'}
              />
              <button
                type="submit"
                className={styles.submitBtn}
                disabled={subStatus === 'loading'}
                aria-label="Subscribe"
              >
                <ArrowRight size={18} strokeWidth={2} />
              </button>
            </form>
            {subMessage && (
              <p
                className={`${styles.statusMsg} ${
                  subStatus === 'success' ? styles.statusSuccess : styles.statusError
                }`}
              >
                {subMessage}
              </p>
            )}
            <p className={styles.consentText}>
              Please keep me up to date with KH Decotis news and offers by email. I can unsubscribe at any time. See our{' '}
              <Link href="/shipping" className={styles.consentLink}>Shipping</Link> &amp;{' '}
              <Link href="/returns" className={styles.consentLink}>Returns</Link> policies.
            </p>
          </div>

          <div className={styles.socialCol} aria-label="Quick Contact Channels">
            <a
              href="https://wa.me/919016816907"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.socialLink}
              aria-label="WhatsApp"
              title="WhatsApp"
            >
              <MessageCircle size={20} strokeWidth={1.8} />
            </a>
            <a
              href="mailto:info@khdecotis.com"
              className={styles.socialLink}
              aria-label="Email KH Decotis"
              title="Email"
            >
              <Mail size={20} strokeWidth={1.8} />
            </a>
            <a
              href="tel:9016816907"
              className={styles.socialLink}
              aria-label="Call KH Decotis"
              title="Call"
            >
              <Phone size={20} strokeWidth={1.8} />
            </a>
            <Link
              href="/contact"
              className={styles.socialLink}
              aria-label="Store Location"
              title="Store Location"
            >
              <MapPin size={20} strokeWidth={1.8} />
            </Link>
          </div>
        </div>

        <div className={styles.bottomBar}>
          <div className={styles.bottomLinks}>
            <Link href="/shipping" className={styles.bottomLink}>Shipping Policy</Link>
            <Link href="/returns" className={styles.bottomLink}>Returns &amp; Refunds</Link>
            <Link href="/contact" className={styles.bottomLink}>Contact Us</Link>
            <Link href="/categories" className={styles.bottomLink}>Product Collections</Link>
            <Link href="/shop" className={styles.bottomLink}>All Products</Link>
          </div>
          <span className={styles.copyright} suppressHydrationWarning>
            &copy; KH Decotis {new Date().getFullYear()}
          </span>
        </div>
      </div>
    </footer>
  );
}
