'use client';

import { useState, useEffect, useRef } from 'react';
import { Heart, ChevronLeft, ChevronRight } from 'lucide-react';
import { useWishlist } from '@/context/WishlistContext';
import { useCart } from '@/context/CartContext';
import { useProducts } from '@/context/ProductContext';
import { useToast } from '@/context/ToastContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from './DealOfTheDay.module.css';
import { getDisplayPrice, getOldPrice, getDiscountText } from '@/lib/priceUtils';
import { getProductUrl } from '@/lib/slugUtils';

export default function DealOfTheDay() {
  const router = useRouter();
  const [timeLeft, setTimeLeft] = useState(0);
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { cartItems, addToCart, initiateBuyNow } = useCart();
  const { products, isMounted } = useProducts();
  const { showToast } = useToast();

  const trackRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const calculateSecondsToMidnight = () => {
      const now = new Date();
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      return Math.floor((midnight.getTime() - now.getTime()) / 1000);
    };

    setTimeLeft(calculateSecondsToMidnight());

    const timer = setInterval(() => {
      setTimeLeft(calculateSecondsToMidnight());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const dynamicDeals = products.filter(p => p.isDealOfDay);

  const canScrollLeft = currentIndex > 0;
  const canScrollRight = dynamicDeals.length > 1 && currentIndex < dynamicDeals.length - 1;

  const updateScrollIndex = () => {
    if (!trackRef.current) return;
    const container = trackRef.current;
    const children = Array.from(container.children);
    if (!children.length) return;

    const scrollLeft = container.scrollLeft;
    let closestIndex = 0;
    let minDiff = Infinity;
    children.forEach((child, idx) => {
      const diff = Math.abs(child.offsetLeft - scrollLeft);
      if (diff < minDiff) {
        minDiff = diff;
        closestIndex = idx;
      }
    });

    setCurrentIndex(closestIndex);
  };

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    track.addEventListener('scroll', updateScrollIndex, { passive: true });
    window.addEventListener('resize', updateScrollIndex);

    return () => {
      track.removeEventListener('scroll', updateScrollIndex);
      window.removeEventListener('resize', updateScrollIndex);
    };
  }, [dynamicDeals.length]);

  const scrollToDeal = (index) => {
    if (!trackRef.current) return;
    const container = trackRef.current;
    const children = container.children;
    if (index >= 0 && index < children.length) {
      const targetCard = children[index];
      container.scrollTo({
        left: targetCard.offsetLeft,
        behavior: 'smooth'
      });
      setCurrentIndex(index);
    }
  };

  const scroll = (direction) => {
    const nextIdx = direction === 'left' 
      ? Math.max(0, currentIndex - 1) 
      : Math.min(dynamicDeals.length - 1, currentIndex + 1);
    scrollToDeal(nextIdx);
  };

  const h = Math.floor(timeLeft / 3600);
  const m = Math.floor((timeLeft % 3600) / 60);
  const s = timeLeft % 60;

  const formatZero = (num) => num.toString().padStart(2, '0');

  if (!isMounted) return null;
  if (dynamicDeals.length === 0) return null;

  const encodeImg = (url) => {
    if (!url) return '';
    if (url.startsWith('http') || url.startsWith('data:')) return url;
    return url.split('/').map(p => encodeURIComponent(p)).join('/');
  };

  return (
    <section className={`${styles.section} animate-fade-in`}>
      <div className={styles.leftSidebar}>
        {/* Animated Background Sunburst mapped directly from snapshot */}
        <div className={styles.rays}></div>
        <div className={styles.sidebarContent}>
          <div className={styles.titleWrap}>
            <span className={styles.wordDeal}>Deal</span>
            <span className={styles.wordOf}>of the</span>
            <span className={styles.wordDay}>DAY</span>
          </div>
          <div className={styles.timerWrapper}>
            <p className={styles.endsInText}>Ends In</p>
            <div className={styles.timer}>
              <div className={styles.timeBlock}>{formatZero(h)}<span className={styles.timeLabel}>h</span></div>
              <span className={styles.colon}>:</span>
              <div className={styles.timeBlock}>{formatZero(m)}<span className={styles.timeLabel}>m</span></div>
              <span className={styles.colon}>:</span>
              <div className={styles.timeBlock}>{formatZero(s)}<span className={styles.timeLabel}>s</span></div>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.carouselWrapper}>
        {canScrollLeft && (
          <button 
            type="button"
            className={`${styles.navBtn} ${styles.navBtnLeft}`}
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); scroll('left'); }}
            aria-label="Previous Deal"
          >
            <ChevronLeft size={20} />
          </button>
        )}

        {canScrollRight && (
          <button 
            type="button"
            className={`${styles.navBtn} ${styles.navBtnRight}`}
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); scroll('right'); }}
            aria-label="Next Deal"
          >
            <ChevronRight size={20} />
          </button>
        )}

        <div ref={trackRef} className={styles.carouselTrack}>
          {dynamicDeals.map(deal => (
            <Link href={getProductUrl(deal)} key={deal._id || deal.id} className={styles.dealCard} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className={styles.cardImageWrapper}>
                <span className={styles.dealTag}>Deal Of The Day</span>
                <img src={encodeImg(deal.images?.[0]) || 'https://via.placeholder.com/300'} alt={deal.title} className={styles.cardImg} />
                <button 
                  style={{ position: 'absolute', top: '12px', right: '12px', background: 'transparent', border: 'none', cursor: 'pointer', zIndex: 10 }}
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleWishlist(deal); }}
                  aria-label={isInWishlist(deal._id || deal.id) ? "Remove from wishlist" : "Add to wishlist"}
                >
                  <Heart size={24} strokeWidth={1.5} fill={isInWishlist(deal._id || deal.id) ? '#ef4444' : 'transparent'} color={isInWishlist(deal._id || deal.id) ? '#ef4444' : '#525252'} />
                </button>
              </div>
              <div className={styles.cardBody}>
                <h3 className={styles.productTitle}>{deal.title}</h3>
                <p className={styles.productCategory}>{deal.category}</p>
                <div className={styles.priceRow}>
                  {(() => {
                    const price = getDisplayPrice(deal);
                    const effectiveOldPrice = getOldPrice(deal, price);
                    const discountText = getDiscountText(deal, price, effectiveOldPrice);
                    return (
                      <>
                        <span className={styles.currentPrice}>₹{price}</span>
                        {effectiveOldPrice > price && <span className={styles.oldPrice}>₹{effectiveOldPrice}</span>}
                        {discountText && <span className={styles.discountBadge}>{discountText}</span>}
                      </>
                    );
                  })()}
                </div>
                <div className={styles.limitedOffer}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                  Limited Time Offer
                </div>
                <div style={{ display: 'flex', gap: '8px', marginTop: '12px', width: '100%' }}>
                  {deal?.inStock === false ? (
                    <button 
                      disabled
                      style={{ flex: 1, background: '#d4d4d4', color: '#737373', fontSize: '0.85rem', fontWeight: 800, padding: '10px 4px', border: 'none', borderRadius: '4px', cursor: 'not-allowed', letterSpacing: '1px', textTransform: 'uppercase', height: '42px' }}
                    >
                      OUT OF STOCK
                    </button>
                  ) : (
                    <>
                      <button 
                        className={styles.addToCartBtn}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          addToCart({ ...deal, price: deal.price || deal.currentPrice }, 1);
                          showToast({
                            title: 'Added to cart',
                            message: deal.title,
                            actionLabel: 'View Cart',
                            actionHref: '/cart',
                          });
                        }}
                        style={{ flex: 1, background: cartItems?.some(item => (item._id || item.id) === (deal._id || deal.id)) ? '#f0edf9' : '#fff', color: cartItems?.some(item => (item._id || item.id) === (deal._id || deal.id)) ? '#5a3fc0' : '#3b2d6e', border: '1px solid #d4cce8', padding: '10px 4px', fontSize: '0.85rem', whiteSpace: 'nowrap', height: '42px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}
                      >
                        {cartItems?.some(item => (item._id || item.id) === (deal._id || deal.id)) ? 'In Cart' : 'Add To Cart'}
                      </button>
                      <button 
                        className={styles.addToCartBtn}
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); initiateBuyNow({ ...deal, price: deal.price || deal.currentPrice }, 1); router.push('/checkout'); }}
                        style={{ flex: 1, background: '#3b2d6e', color: '#fff', padding: '10px 4px', fontSize: '0.85rem', border: '1px solid #3b2d6e', whiteSpace: 'nowrap', height: '42px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}
                      >
                        Buy Now
                      </button>
                    </>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>

        {dynamicDeals.length > 1 && (
          <div className={styles.carouselFooter}>
            <div className={styles.dealPill}>
              Deal <strong>{currentIndex + 1}</strong> of {dynamicDeals.length}
            </div>
            <div className={styles.dotsTrack}>
              {dynamicDeals.slice(0, Math.min(dynamicDeals.length, 6)).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`${styles.dot} ${idx === Math.min(currentIndex, 5) ? styles.activeDot : ''}`}
                  onClick={(e) => { e.preventDefault(); scrollToDeal(idx); }}
                  aria-label={`Go to deal ${idx + 1}`}
                />
              ))}
              {dynamicDeals.length > 6 && (
                <span className={styles.moreDots}>+{dynamicDeals.length - 6}</span>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
