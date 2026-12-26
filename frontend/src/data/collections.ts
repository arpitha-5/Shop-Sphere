import { CollectionItem } from '@/types';

export const HERO_CAMPAIGNS = [
  {
    id: 'hero-1',
    eyebrow: 'AUTUMN / WINTER ATELIER 2026',
    headline: 'Sculpted Forms. Timeless Craft.',
    subheadline:
      'Discover architectural outerwear, Italian mulberry silk, and precision acoustic hardware curated for the discerning modern wardrobe.',
    ctaPrimary: 'Shop Collection',
    ctaSecondary: 'Explore Trending',
    image:
      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1800&q=85',
    linkPrimary: '/shop?collection=autumn-atelier',
    linkSecondary: '/shop?sort=featured',
  },
  {
    id: 'hero-2',
    eyebrow: 'MINIMAL TECH & SOUND',
    headline: 'Precision Objects for Quiet Focus.',
    subheadline:
      'Beryllium acoustic drivers, CNC aluminum keyboards, and sapphire-crystal timepieces designed with obsessive attention to tactile detail.',
    ctaPrimary: 'Shop Electronics',
    ctaSecondary: 'View New Arrivals',
    image:
      'https://images.unsplash.com/photo-1491933382434-500287f9b54b?auto=format&fit=crop&w=1800&q=85',
    linkPrimary: '/shop/electronics',
    linkSecondary: '/shop?sort=newest',
  },
  {
    id: 'hero-3',
    eyebrow: 'THE EVENING EDIT',
    headline: 'Fluid Silhouettes After Dusk.',
    subheadline:
      'Grade 6A bias-cut silks, hand-welted suede, and 18K gold vermeil essentials built for effortless elevation.',
    ctaPrimary: 'Shop Women',
    ctaSecondary: 'Shop Accessories',
    image:
      'https://images.unsplash.com/photo-1483985988635-f77933119e7e?auto=format&fit=crop&w=1800&q=85',
    linkPrimary: '/shop/women',
    linkSecondary: '/shop/accessories',
  },
];

export const FEATURED_COLLECTIONS: CollectionItem[] = [
  {
    id: 'col-1',
    slug: 'autumn-atelier',
    title: 'Autumn Atelier',
    subtitle: 'Architectural Tailoring',
    description: 'Double-faced cashmere coats, Goodyear suede, and Tuscan leather totes.',
    image:
      'https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?auto=format&fit=crop&w=1000&q=85',
    categoryLink: '/shop?collection=autumn-atelier',
    itemCount: 14,
    tag: 'autumn-atelier',
  },
  {
    id: 'col-2',
    slug: 'minimal-tech',
    title: 'Minimal Tech',
    subtitle: 'Acoustics & Workspace',
    description: 'Milled aluminum audio gear, mechanical keyboards, and titanium wearables.',
    image:
      'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1000&q=85',
    categoryLink: '/shop?collection=minimal-tech',
    itemCount: 11,
    tag: 'minimal-tech',
  },
  {
    id: 'col-3',
    slug: 'evening-atelier',
    title: 'Evening Edit',
    subtitle: 'Silk & Horology',
    description: 'Lustrous mulberry silk, sapphire chronographs, and small-batch extrait.',
    image:
      'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1000&q=85',
    categoryLink: '/shop?collection=evening-atelier',
    itemCount: 9,
    tag: 'evening-atelier',
  },
  {
    id: 'col-4',
    slug: 'modern-essentials',
    title: 'Modern Essentials',
    subtitle: 'Elevated Everyday',
    description: 'Japanese selvedge denim, Supima oxfords, and Italian court sneakers.',
    image:
      'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1000&q=85',
    categoryLink: '/shop?collection=modern-essentials',
    itemCount: 16,
    tag: 'modern-essentials',
  },
];

export const FEATURED_BRANDS = [
  { name: 'ATELIER ARPITHA', origin: 'MILAN', specialty: 'Tailoring & Horology' },
  { name: 'MAISON SOLIS', origin: 'PARIS', specialty: 'Silk & Cashmere' },
  { name: 'KURO ACOUSTICS', origin: 'TOKYO', specialty: 'Reference Audio' },
  { name: 'NORDIC FORM', origin: 'COPENHAGEN', specialty: 'Technical Apparel' },
  { name: 'AURELIA', origin: 'FLORENCE', specialty: 'Leather & Jewelry' },
  { name: 'MONOLITH TECH', origin: 'ZURICH', specialty: 'CNC Hardware' },
];
