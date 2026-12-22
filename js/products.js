/* Page titles, and the products in order: four to a spread.
   The first product uses assets/product-01.webp, the second product-02.webp, and so on. */
window.AMORE_TITLES = [
  "A little drama, a lot of bloom.",
  "Colour for the moments ahead.",
  "Made to be remembered.",
  "The art of thoughtful gifting.",
  "A new year, in full bloom."
];
/* For each photo, in order: how far down to look when the frame trims top or bottom.
   0 keeps the top, 100 keeps the bottom. */
const LOOK = [75, 90, 100, 60, 60, 40, 85, 100, 60, 15, 100, 10, 85, 50, 70, 50, 90, 50, 50, 40];
window.AMORE_PRODUCTS = [
  "Velvet Burgundy Bouquet", "Scarlet Lily Bouquet", "Ruby & Ivory Bouquet", "Crimson Rose Bouquet",
  "Burgundy Garden Bouquet", "Lavender Dreams Bouquet", "Lilac Meadow Bouquet", "Lavender Blush Bouquet",
  "Just For You Bouquet Box", "Blush Bloom Gift Bag", "Bluebell Garden Bouquet", "Evergreen Bloom Wreath",
  "Personalised Name / Year Floral Wreath", "Blush Bloom Car Charm", "Pink Petal Basket", "Lavender Basket Garden",
  "Little Hearts Planter", "Petite Bloom Planter", "Mini Blossom Collection", "Blooming Wishes Planter"
].map((name, i) => {
  const no = String(i + 1).padStart(2, "0");
  return { name, no, y: LOOK[i] ?? 50, src: `assets/product-${no}.webp` };
});
