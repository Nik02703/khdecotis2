import Link from 'next/link';
import styles from '@/app/page.module.css';
import { ACTIVE_CATEGORIES } from '@/lib/categories';

export default function CategoriesPage() {
  return (
    <div className={`container ${styles.section} animate-fade-in`} style={{ minHeight: '80vh', paddingTop: '4rem' }}>
      <header className="page-header">
        <h1 className="page-title">Master Collections</h1>
        <p className="page-subtitle">Select a category to explore highly curated sub-divisions mapping to our premium collections.</p>
      </header>

      <div className={styles.categoryGrid}>
        {ACTIVE_CATEGORIES.map((category) => (
          <Link key={category.slug} href={`/category/${category.slug}`} className={styles.categoryCard}>
            <img src={category.image} alt={category.name} className={styles.categoryImg} />
            <h3 className={styles.categoryTitle}>{category.name}</h3>
          </Link>
        ))}
      </div>
    </div>
  );
}
