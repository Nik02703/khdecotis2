import Link from 'next/link';
import styles from './page.module.css';
import Button from '@/components/ui/Button';
import BestsellerCarousel from '@/components/ui/BestsellerCarousel';
import ShopTheLook from '@/components/ui/ShopTheLook';
import ReviewsSection from '@/components/ui/ReviewsSection';
import PromoBento from '@/components/ui/PromoBento';
import DealOfTheDay from '@/components/ui/DealOfTheDay';
import BudgetDealsRow from '@/components/ui/BudgetDealsRow';
import LightningBanner from '@/components/ui/LightningBanner';
import NewArrivals from '@/components/ui/NewArrivals';
import connectToDatabase from '@/lib/mongoose';
import Product from '@/models/Product';
import { DUMMY_PRODUCTS } from '@/lib/dummyProducts';
import { ACTIVE_CATEGORIES } from '@/lib/categories';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function Home() {
  // Fetch bestseller products from DB
  let bestsellerProducts = DUMMY_PRODUCTS; // fallback
  let dealsProducts = [];
  try {
    await connectToDatabase();
    const dbBestsellers = await Product.find({ isBestseller: true }).sort({ createdAt: -1 }).lean();
    if (dbBestsellers && dbBestsellers.length > 0) {
      bestsellerProducts = JSON.parse(JSON.stringify(dbBestsellers));
    }
    const allDbProducts = await Product.find({}).sort({ createdAt: -1 }).limit(8).lean();
    if (allDbProducts && allDbProducts.length > 0) {
      dealsProducts = JSON.parse(JSON.stringify(allDbProducts));
    }
  } catch (e) {
    console.warn('[Home] DB fetch failed, using fallback');
  }

  return (
    <>
      <section className={styles.hero}>
        <video 
          className={styles.heroVideo} 
          src="/home.mp4" 
          autoPlay 
          loop 
          muted 
          playsInline
          preload="auto"
          poster="/bedsheets.png"
        />
        <div className={styles.heroOverlay}></div>
        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>The Art of Living</h1>
          <p className={styles.heroSubtitle}>
            Curated premium essentials designed to bring comfort, elegance, and unrivaled quality to your sanctuary.
          </p>
          <Button href="/shop" variant="secondary" className={styles.ctaBtn}>
            Explore Collection
          </Button>
        </div>
      </section>

      <section className={`container ${styles.section} animate-fade-in`}>
        <h2 className={styles.sectionTitle}>Shop by Category</h2>
        <div className={styles.categoryGrid}>
          {ACTIVE_CATEGORIES.map((category) => (
            <Link key={category.slug} href={`/category/${category.slug}`} className={styles.categoryCard}>
              <img src={category.image} alt={category.name} className={styles.categoryImg} />
              <h3 className={styles.categoryTitle}>{category.name}</h3>
            </Link>
          ))}
        </div>
      </section>



      {/* Deal Of The Day Active Countdown */}
      <DealOfTheDay />

      {/* Budget Deals Row (Under ₹399 / ₹499 & Trending Deals) */}
      <BudgetDealsRow products={dealsProducts} />

      {/* 3D Typography "New Arrivals" block with Filtering Layouts */}
      <NewArrivals />

      {/* 5-Card Grid Bento Box Discounts */}
      <PromoBento />

      {/* Interactive Shop The Look Feature */}
      <ShopTheLook />

      {/* Full-width Promotional Banner */}
      <section className={styles.promoBanner}>
        <img src="/bedsheets.png" alt="Bedsheets Exclusive Sale" className={styles.promoBg} />
        <div className={styles.promoContent}>
          <h2 className={styles.promoTitle}>65% OFF</h2>
          <p className={styles.promoSubtitle}>On Premium Luxury Bedsheets</p>
          <a href="/category/bedsheets">
            <Button variant="vibrant">Shop The Sale</Button>
          </a>
        </div>
      </section>

      <section className={`container ${styles.section} animate-fade-in`}>
        <h2 className={styles.sectionTitle}>Bestsellers</h2>
        <BestsellerCarousel products={bestsellerProducts} />
      </section>

      {/* Global Animated Customer Feedback Ribbon */}
      <ReviewsSection />
    </>
  );
}
