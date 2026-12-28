// Active store categories — single source of truth across navigation, grids, and admin.
export const ACTIVE_CATEGORIES = [
  {
    name: 'Bedsheets',
    label: 'Bedsheets',
    slug: 'bedsheets',
    image: '/bedsheets.png',
  },
  {
    name: 'Comforter',
    label: 'Comforters',
    slug: 'comforter',
    image: '/Blanket.avif',
  },
  {
    name: 'Blankets',
    label: 'Blankets',
    slug: 'blankets',
    image: '/blankets.png',
  },
];

export function normalizeCategoryValue(value) {
  return (value || '').toString().toLowerCase().replace(/[-_]+/g, ' ').trim();
}

export function singularizeCategoryValue(value) {
  return normalizeCategoryValue(value).replace(/e?s$/, '');
}

export function findActiveCategory(slugOrName) {
  const target = singularizeCategoryValue(slugOrName);
  if (!target) return null;
  return (
    ACTIVE_CATEGORIES.find(
      (cat) =>
        singularizeCategoryValue(cat.slug) === target ||
        singularizeCategoryValue(cat.name) === target ||
        singularizeCategoryValue(cat.label) === target
    ) || null
  );
}

export function matchesCategory(productCategory, targetSlug) {
  const active = findActiveCategory(targetSlug);
  if (!active) return false;

  const normCat = normalizeCategoryValue(productCategory);
  const singCat = singularizeCategoryValue(productCategory);
  const singTarget = singularizeCategoryValue(active.slug);

  if (singCat === singTarget) return true;
  if (singTarget === 'bedsheet' && (normCat.includes('bedding') || normCat.includes('bedroom'))) {
    return true;
  }
  return false;
}
