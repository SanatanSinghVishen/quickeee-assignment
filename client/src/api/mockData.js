import { calculateDiscountPercent } from '../domain/pricing';

export const WATCH_CATEGORIES = [
  'Minimal',
  'Classic',
  'Chronograph',
  'Smart',
  'Adventure',
  'Luxury',
];

function createVariant(variant) {
  return {
    ...variant,
    discount: calculateDiscountPercent(variant.mrp, variant.price),
  };
}

export const mockWatches = [
  {
    id: 'chr-solstice-01',
    slug: 'aether-solstice-minimal',
    brand: 'Aether Atelier',
    name: 'Solstice Minimal 38',
    category: 'Minimal',
    badge: 'Bestseller',
    description:
      'Ultra-thin brushed stainless steel case with domed sapphire crystal and quiet baton markers crafted for daily wear.',
    variants: [
      createVariant({
        id: 'chr-solstice-01-ivory',
        dialColor: 'Warm Ivory',
        strapColor: 'Saddle Tan',
        strapMaterial: 'Italian Calfskin',
        caseSize: '38mm',
        finish: 'Brushed Steel',
        colorHex: '#EDE6D8',
        mrp: 4999,
        price: 3999,
        inStock: true,
        images: ['/placeholder.svg'],
      }),
      createVariant({
        id: 'chr-solstice-01-obsidian',
        dialColor: 'Matte Obsidian',
        strapColor: 'Espresso Brown',
        strapMaterial: 'Full-Grain Leather',
        caseSize: '40mm',
        finish: 'PVD Gunmetal',
        colorHex: '#232220',
        mrp: 5499,
        price: 4299,
        inStock: true,
        images: ['/placeholder.svg'],
      }),
    ],
  },
  {
    id: 'chr-meridian-02',
    slug: 'aurelia-meridian-classic',
    brand: 'Aurelia Horology',
    name: 'Meridian Heritage',
    category: 'Classic',
    badge: 'Signature',
    description:
      'Sunburst champagne dial paired with blued leaf hands and a stepped bezel inspired by mid-century dress chronometers.',
    variants: [
      createVariant({
        id: 'chr-meridian-02-champagne',
        dialColor: 'Champagne',
        strapColor: 'Cognac',
        strapMaterial: 'Alligator-Grain Leather',
        caseSize: '40mm',
        finish: 'Polished Rose Gold',
        colorHex: '#D8C29D',
        mrp: 9999,
        price: 7999,
        inStock: true,
        images: ['/placeholder.svg'],
      }),
    ],
  },
];
