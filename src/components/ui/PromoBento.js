import Link from 'next/link';
import styles from './PromoBento.module.css';

const PROMOS = [
  {
    id: 1,
    title: "BEDSHEETS",
    discount: "Up to 65% OFF",
    link: "/category/bedsheets",
    image: "/bedsheets.png",
    tall: true
  },
  {
    id: 2,
    title: "COMFORTERS",
    discount: "Up to 45% OFF",
    link: "/category/comforter",
    image: "/Blanket.avif"
  },
  {
    id: 3,
    title: "BLANKETS",
    discount: "Up to 50% OFF",
    link: "/category/blankets",
    image: "/blankets.png"
  }
];

export default function PromoBento() {
  return (
    <section className={`container ${styles.promoSection} animate-fade-in`}>
      <div className={styles.bentoGrid}>
        {PROMOS.map(promo => (
          <Link 
            href={promo.link} 
            key={promo.id} 
            className={`${styles.bentoCard} ${promo.tall ? styles.tallCard : ''}`}
          >
            <img src={promo.image} alt={promo.title} className={styles.bentoImage} />
            {/* Dark gradient overlay guarantees text readability regardless of background image brightness */}
            <div className={styles.bentoOverlay}></div>
            <div className={styles.bentoContent}>
              <h3 className={styles.bentoTitle}>{promo.title}</h3>
              <p className={styles.bentoDiscount}>{promo.discount}</p>
              <button className={styles.bentoBtn}>Shop Now</button>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
