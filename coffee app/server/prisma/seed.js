import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding Buna Coffee demonstration database...');

  // 1. Seed Regions
  const regionsData = [
    {
      name: 'Sidama',
      slug: 'sidama',
      description:
        'High-altitude southern highlands renowned for balanced, sweet, and floral coffees with vibrant citrus acidity and silky body.',
      altitude: '1,800 – 2,200 m',
      harvestSeason: 'October – January',
      flavorProfile: 'Floral, bergamot, stone fruit, milk chocolate',
      image: '/images/coffee-sidama.jpg',
    },
    {
      name: 'Yirgacheffe',
      slug: 'yirgacheffe',
      description:
        'Celebrated micro-region inside Gedeo producing delicate, tea-like washed coffees bursting with jasmine blossom and lemon zest.',
      altitude: '1,900 – 2,300 m',
      harvestSeason: 'November – January',
      flavorProfile: 'Jasmine, lemon zest, honey, white tea',
      image: '/images/coffee-yirgacheffe.jpg',
    },
    {
      name: 'Jimma',
      slug: 'jimma',
      description:
        'Historic southwestern coffee forest region delivering rich, full-bodied beans with dark cocoa, spice, and roasted hazelnut notes.',
      altitude: '1,500 – 1,900 m',
      harvestSeason: 'October – December',
      flavorProfile: 'Dark chocolate, roasted almond, warm spice',
      image: '/images/coffee-jimma.jpg',
    },
    {
      name: 'Ethiopian Blend',
      slug: 'ethiopian-blend',
      description:
        'Signature small-batch house blend combining washed Sidama, aromatic Yirgacheffe, and bold Jimma beans for everyday excellence.',
      altitude: '1,650 – 2,200 m',
      harvestSeason: 'Year-round curation',
      flavorProfile: 'Caramel, toasted nut, ripe berry, velvety finish',
      image: '/images/coffee-blend.jpg',
    },
  ];

  const regions = {};
  for (const r of regionsData) {
    regions[r.slug] = await prisma.coffeeRegion.upsert({
      where: { slug: r.slug },
      update: r,
      create: r,
    });
  }

  // 2. Seed Categories
  const categoriesData = [
    {
      name: 'Single Origin',
      slug: 'single-origin',
      description: 'Whole bean and ground micro-lots from single Ethiopian regions.',
      image: '/images/coffee-sidama.jpg',
      sortOrder: 1,
    },
    {
      name: 'Espresso',
      slug: 'espresso',
      description: 'Bold Ethiopian espresso roasts and brewed shots with rich crema.',
      image: '/images/cat-espresso.jpg',
      sortOrder: 2,
    },
    {
      name: 'Cappuccino',
      slug: 'cappuccino',
      description: 'Velvety espresso layered with steamed milk and silky micro-foam.',
      image: '/images/cat-cappuccino.jpg',
      sortOrder: 3,
    },
    {
      name: 'Macchiato',
      slug: 'macchiato',
      description: 'Classic Addis-style layered macchiato with bold Buna espresso.',
      image: '/images/cat-macchiato.jpg',
      sortOrder: 4,
    },
    {
      name: 'Latte',
      slug: 'latte',
      description: 'Smooth and comforting specialty latte crafted with highland beans.',
      image: '/images/cat-latte.jpg',
      sortOrder: 5,
    },
    {
      name: 'Traditional Coffee',
      slug: 'traditional-coffee',
      description: 'Authentic Buna ceremony coffees roasted for clay jebena brewing.',
      image: '/images/coffee-ceremony.jpg',
      sortOrder: 6,
    },
  ];

  const categories = {};
  for (const c of categoriesData) {
    categories[c.slug] = await prisma.category.upsert({
      where: { slug: c.slug },
      update: c,
      create: c,
    });
  }

  // 3. Seed Demo Users (Admin + Customer)
  const adminPasswordHash = await bcrypt.hash('Admin@Buna2026!', 12);
  const customerPasswordHash = await bcrypt.hash('Coffee@2026!', 12);

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@bunacoffee.et' },
    update: { role: 'ADMIN' },
    create: {
      fullName: 'Buna Store Admin',
      email: 'admin@bunacoffee.et',
      phone: '+251 911 000 001',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
      cart: { create: {} },
    },
  });

  const demoCustomer = await prisma.user.upsert({
    where: { email: 'amariya@bunacoffee.et' },
    update: {},
    create: {
      fullName: 'Amariya Tesfaw',
      email: 'amariya@bunacoffee.et',
      phone: '+251 911 234 567',
      passwordHash: customerPasswordHash,
      role: 'CUSTOMER',
      cart: { create: {} },
    },
  });

  const demoCustomer2 = await prisma.user.upsert({
    where: { email: 'dawit@bunacoffee.et' },
    update: {},
    create: {
      fullName: 'Dawit Bekele',
      email: 'dawit@bunacoffee.et',
      phone: '+251 922 345 678',
      passwordHash: customerPasswordHash,
      role: 'CUSTOMER',
      cart: { create: {} },
    },
  });

  // Saved Demo Address for Amariya
  let amariyaAddress = await prisma.address.findFirst({
    where: { userId: demoCustomer.id },
  });
  if (!amariyaAddress) {
    amariyaAddress = await prisma.address.create({
      data: {
        userId: demoCustomer.id,
        label: 'Home',
        region: 'Sidama',
        city: 'Hawassa',
        streetAddress: 'Hawassa University Area, Main Gate Road',
        deliveryInstructions: 'Call upon arrival near the main gate.',
        isDefault: true,
      },
    });
  }

  // 4. Seed Products (Clearly marked demo catalog in ETB)
  const productsData = [
    {
      name: 'Sidama Coffee',
      slug: 'sidama-coffee',
      description:
        'Smooth and floral coffee from Sidama, with bright acidity and rich aroma. Small-batch roasted to highlight delicate bergamot, peach, and toasted caramel sweetness. (Demonstration catalog item.)',
      price: 320,
      compareAtPrice: 360,
      image: '/images/coffee-sidama.jpg',
      gallery: ['/images/coffee-sidama.jpg', '/images/home-hero.jpg', '/images/coffee-ceremony.jpg'],
      stock: 48,
      roastLevel: 'MEDIUM',
      processingMethod: 'Washed',
      coffeeVariety: 'Ethiopian Heirloom',
      flavorNotes: ['Floral', 'Bergamot', 'Stone Fruit', 'Sweet Caramel'],
      weight: '250g',
      availableWeights: ['250g', '500g', '1kg'],
      isDrink: false,
      categoryId: categories['single-origin'].id,
      regionId: regions['sidama'].id,
      isFeatured: true,
      salesCount: 124,
      avgRating: 4.8,
      reviewCount: 2,
    },
    {
      name: 'Yirgacheffe Coffee',
      slug: 'yirgacheffe-coffee',
      description:
        'Bright, aromatic highland coffee prized for its crisp citrus clarity, white jasmine blossoms, and honey-sweet tea-like finish. Ideal for pour-over, V60, and French press. (Demonstration catalog item.)',
      price: 350,
      compareAtPrice: 390,
      image: '/images/coffee-yirgacheffe.jpg',
      gallery: ['/images/coffee-yirgacheffe.jpg', '/images/home-hero.jpg'],
      stock: 36,
      roastLevel: 'LIGHT',
      processingMethod: 'Washed',
      coffeeVariety: 'Heirloom (Kurume)',
      flavorNotes: ['Jasmine', 'Lemon Zest', 'Honey', 'White Tea'],
      weight: '250g',
      availableWeights: ['250g', '500g', '1kg'],
      isDrink: false,
      categoryId: categories['single-origin'].id,
      regionId: regions['yirgacheffe'].id,
      isFeatured: true,
      salesCount: 98,
      avgRating: 4.9,
      reviewCount: 2,
    },
    {
      name: 'Jimma Coffee',
      slug: 'jimma-coffee',
      description:
        'Rich and bold forest-grown coffee from Jimma with velvety body, dark cocoa depth, and warm roasted spice. Wonderful for traditional jebena brewing and espresso. (Demonstration catalog item.)',
      price: 300,
      image: '/images/coffee-jimma.jpg',
      gallery: ['/images/coffee-jimma.jpg', '/images/home-hero.jpg'],
      stock: 60,
      roastLevel: 'MEDIUM_DARK',
      processingMethod: 'Natural',
      coffeeVariety: 'Forest Heirloom',
      flavorNotes: ['Dark Chocolate', 'Roasted Almond', 'Warm Spice'],
      weight: '250g',
      availableWeights: ['250g', '500g', '1kg'],
      isDrink: false,
      categoryId: categories['single-origin'].id,
      regionId: regions['jimma'].id,
      isFeatured: true,
      salesCount: 76,
      avgRating: 4.7,
      reviewCount: 1,
    },
    {
      name: 'Ethiopian Blend',
      slug: 'ethiopian-blend',
      description:
        'Our signature house blend harmonizing floral Sidama, crisp Yirgacheffe, and deep Jimma beans for a balanced daily cup with toasted nuts and berry sweetness. (Demonstration catalog item.)',
      price: 340,
      compareAtPrice: 380,
      image: '/images/coffee-blend.jpg',
      gallery: ['/images/coffee-blend.jpg', '/images/home-hero.jpg'],
      stock: 42,
      roastLevel: 'MEDIUM',
      processingMethod: 'Washed & Natural',
      coffeeVariety: 'Regional Blend',
      flavorNotes: ['Caramel', 'Toasted Nut', 'Ripe Berry', 'Velvety Body'],
      weight: '250g',
      availableWeights: ['250g', '500g', '1kg'],
      isDrink: false,
      categoryId: categories['single-origin'].id,
      regionId: regions['ethiopian-blend'].id,
      isFeatured: true,
      salesCount: 89,
      avgRating: 4.8,
      reviewCount: 1,
    },
    {
      name: 'Sidama Espresso Roast',
      slug: 'sidama-espresso-roast',
      description:
        'Precision medium-dark roast calibrated for espresso machines, yielding thick golden crema with notes of cocoa nibs, dried fig, and orange peel. (Demonstration catalog item.)',
      price: 365,
      image: '/images/cat-espresso.jpg',
      gallery: ['/images/cat-espresso.jpg', '/images/coffee-sidama.jpg'],
      stock: 12,
      roastLevel: 'DARK',
      processingMethod: 'Natural',
      coffeeVariety: 'Ethiopian Heirloom',
      flavorNotes: ['Cocoa Nib', 'Dried Fig', 'Orange Peel'],
      weight: '250g',
      availableWeights: ['250g', '500g', '1kg'],
      isDrink: true,
      categoryId: categories['espresso'].id,
      regionId: regions['sidama'].id,
      isFeatured: false,
      salesCount: 64,
      avgRating: 4.8,
      reviewCount: 0,
    },
    {
      name: 'Addis Classic Cappuccino',
      slug: 'addis-classic-cappuccino',
      description:
        'Freshly pulled Ethiopian espresso paired with velvety steamed milk and silky foam. Balanced, aromatic, and customizable to your sugar and milk preference. (Demonstration catalog item.)',
      price: 120,
      image: '/images/cat-cappuccino.jpg',
      gallery: ['/images/cat-cappuccino.jpg'],
      stock: 80,
      roastLevel: 'MEDIUM_DARK',
      processingMethod: 'Washed',
      coffeeVariety: 'Regional Blend',
      flavorNotes: ['Sweet Milk', 'Hazelnut', 'Espresso Crema'],
      weight: 'Medium',
      availableWeights: ['Small', 'Medium', 'Large'],
      isDrink: true,
      categoryId: categories['cappuccino'].id,
      regionId: regions['ethiopian-blend'].id,
      isFeatured: false,
      salesCount: 112,
      avgRating: 4.9,
      reviewCount: 0,
    },
    {
      name: 'Ethiopian Macchiato',
      slug: 'ethiopian-macchiato',
      description:
        'Iconic layered macchiato inspired by Addis Ababa coffee houses — bold ristretto over lightly sweetened frothed milk. (Demonstration catalog item.)',
      price: 95,
      image: '/images/cat-macchiato.jpg',
      gallery: ['/images/cat-macchiato.jpg'],
      stock: 90,
      roastLevel: 'DARK',
      processingMethod: 'Natural',
      coffeeVariety: 'Forest Heirloom',
      flavorNotes: ['Rich Crema', 'Caramelized Milk', 'Cocoa'],
      weight: 'Medium',
      availableWeights: ['Small', 'Medium', 'Large'],
      isDrink: true,
      categoryId: categories['macchiato'].id,
      regionId: regions['jimma'].id,
      isFeatured: false,
      salesCount: 145,
      avgRating: 4.9,
      reviewCount: 0,
    },
    {
      name: 'Highland Honey Latte',
      slug: 'highland-honey-latte',
      description:
        'Smooth double espresso folded into creamy steamed milk with a delicate whisper of Ethiopian highland floral sweetness. (Demonstration catalog item.)',
      price: 135,
      image: '/images/cat-latte.jpg',
      gallery: ['/images/cat-latte.jpg'],
      stock: 75,
      roastLevel: 'MEDIUM',
      processingMethod: 'Washed',
      coffeeVariety: 'Heirloom (Kurume)',
      flavorNotes: ['Floral Honey', 'Silky Milk', 'Vanilla'],
      weight: 'Medium',
      availableWeights: ['Small', 'Medium', 'Large'],
      isDrink: true,
      categoryId: categories['latte'].id,
      regionId: regions['yirgacheffe'].id,
      isFeatured: false,
      salesCount: 83,
      avgRating: 4.7,
      reviewCount: 0,
    },
    {
      name: 'Traditional Buna Ceremony Pack',
      slug: 'traditional-buna-ceremony-pack',
      description:
        'Whole green & lightly roasted heritage beans curated specifically for the traditional Ethiopian clay jebena coffee ceremony. Fresh aroma and unforgettable richness. (Demonstration catalog item.)',
      price: 420,
      compareAtPrice: 480,
      image: '/images/coffee-ceremony.jpg',
      gallery: ['/images/coffee-ceremony.jpg', '/images/coffee-jimma.jpg'],
      stock: 9,
      roastLevel: 'MEDIUM_DARK',
      processingMethod: 'Natural',
      coffeeVariety: 'Heritage Heirloom',
      flavorNotes: ['Incense Spice', 'Dark Cocoa', 'Wild Berry'],
      weight: '500g',
      availableWeights: ['250g', '500g', '1kg'],
      isDrink: false,
      categoryId: categories['traditional-coffee'].id,
      regionId: regions['jimma'].id,
      isFeatured: true,
      salesCount: 68,
      avgRating: 4.9,
      reviewCount: 0,
    },
    {
      name: 'Yirgacheffe Natural Reserve',
      slug: 'yirgacheffe-natural-reserve',
      description:
        'Sun-dried on raised bamboo beds for 18 days to concentrate juicy strawberry, peach blossom, and dark honey sweetness. (Demonstration catalog item.)',
      price: 390,
      image: '/images/coffee-yirgacheffe.jpg',
      gallery: ['/images/coffee-yirgacheffe.jpg'],
      stock: 14,
      roastLevel: 'LIGHT',
      processingMethod: 'Natural',
      coffeeVariety: 'Ethiopian Heirloom',
      flavorNotes: ['Strawberry', 'Peach Blossom', 'Dark Honey'],
      weight: '250g',
      availableWeights: ['250g', '500g', '1kg'],
      isDrink: false,
      categoryId: categories['single-origin'].id,
      regionId: regions['yirgacheffe'].id,
      isFeatured: false,
      salesCount: 52,
      avgRating: 4.9,
      reviewCount: 0,
    },
  ];

  const products = {};
  for (const p of productsData) {
    products[p.slug] = await prisma.product.upsert({
      where: { slug: p.slug },
      update: p,
      create: p,
    });
  }

  // 5. Seed Demo Reviews (marked isDemo: true)
  const demoReviews = [
    {
      userId: demoCustomer.id,
      productId: products['sidama-coffee'].id,
      rating: 5,
      comment: 'Demo review: wonderfully aromatic and balanced citrus sweetness for morning pour-over.',
      isDemo: true,
    },
    {
      userId: demoCustomer2.id,
      productId: products['sidama-coffee'].id,
      rating: 5,
      comment: 'Demo review: smooth medium roast with a clean floral finish and fresh fragrance.',
      isDemo: true,
    },
    {
      userId: demoCustomer.id,
      productId: products['yirgacheffe-coffee'].id,
      rating: 5,
      comment: 'Demo review: bright jasmine notes with honey warmth — tastes crisp as iced or hot filter.',
      isDemo: true,
    },
    {
      userId: demoCustomer2.id,
      productId: products['yirgacheffe-coffee'].id,
      rating: 5,
      comment: 'Demo review: tea-like clarity and lively lemon zest. A standout Yirgacheffe cup.',
      isDemo: true,
    },
    {
      userId: demoCustomer.id,
      productId: products['jimma-coffee'].id,
      rating: 5,
      comment: 'Demo review: bold chocolate body that shines when brewed in a traditional jebena.',
      isDemo: true,
    },
    {
      userId: demoCustomer2.id,
      productId: products['ethiopian-blend'].id,
      rating: 5,
      comment: 'Demo review: dependable everyday roast with caramelized nut notes and smooth crema.',
      isDemo: true,
    },
  ];

  for (const r of demoReviews) {
    await prisma.review.upsert({
      where: { userId_productId: { userId: r.userId, productId: r.productId } },
      update: r,
      create: r,
    });
  }

  // 6. Seed Sample Order for tracking screen (#BC-20261225)
  const existingSampleOrder = await prisma.order.findUnique({
    where: { orderNumber: 'BC-20261225' },
  });

  if (!existingSampleOrder) {
    await prisma.order.create({
      data: {
        orderNumber: 'BC-20261225',
        userId: demoCustomer.id,
        addressId: amariyaAddress.id,
        shippingName: demoCustomer.fullName,
        shippingEmail: demoCustomer.email,
        shippingPhone: demoCustomer.phone || '+251 911 234 567',
        shippingRegion: 'Sidama',
        shippingCity: 'Hawassa',
        shippingAddress: 'Hawassa University Area, Main Gate Road',
        deliveryInstructions: 'Call upon arrival.',
        subtotal: 670,
        deliveryFee: 50,
        discount: 0,
        total: 720,
        paymentMethod: 'COD',
        paymentStatus: 'PENDING',
        orderStatus: 'PROCESSING',
        estimatedDelivery: 'Today • 2:00 PM - 4:00 PM',
        items: {
          create: [
            {
              productId: products['sidama-coffee'].id,
              productName: 'Sidama Coffee',
              productImage: '/images/coffee-sidama.jpg',
              selectedSize: '250g',
              unitPrice: 320,
              quantity: 1,
              subtotal: 320,
            },
            {
              productId: products['yirgacheffe-coffee'].id,
              productName: 'Yirgacheffe Coffee',
              productImage: '/images/coffee-yirgacheffe.jpg',
              selectedSize: '250g',
              unitPrice: 350,
              quantity: 1,
              subtotal: 350,
            },
          ],
        },
        statusHistory: {
          create: [
            {
              status: 'ORDER_PLACED',
              note: 'Order placed with Cash on Delivery',
              createdAt: new Date(Date.now() - 55 * 60 * 1000),
            },
            {
              status: 'CONFIRMED',
              note: 'Order confirmed by Buna Coffee team',
              createdAt: new Date(Date.now() - 40 * 60 * 1000),
            },
            {
              status: 'PROCESSING',
              note: 'Beans freshly roasted and packed for dispatch',
              createdAt: new Date(Date.now() - 10 * 60 * 1000),
            },
          ],
        },
      },
    });
  }

  console.log('✅ Seed complete!');
  console.log(`   Admin demo login:    ${adminUser.email} / Admin@Buna2026!`);
  console.log(`   Customer demo login: ${demoCustomer.email} / Coffee@2026!`);
  console.log('   Sample tracked order: #BC-20261225');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
