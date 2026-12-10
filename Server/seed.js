import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import User from './models/User.js';
import Admin from './models/Admin.js';
import Product from './models/Product.js';
import Cart from './models/Cart.js';
import Order from './models/Order.js';

dotenv.config();

const formatDateOffset = (daysOffset = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return date.toISOString().split('T')[0];
};

const calcFinalPrice = (price, discount, qty = 1) => {
  const discountedUnit = Math.round(price * (1 - discount / 100) * 100) / 100;
  return Math.round(discountedUnit * qty * 100) / 100;
};

const seedDatabase = async () => {
  try {
    await connectDB();

    console.log('Clearing existing collections...');
    await Promise.all([
      User.deleteMany({}),
      Admin.deleteMany({}),
      Product.deleteMany({}),
      Cart.deleteMany({}),
      Order.deleteMany({}),
    ]);

    console.log('Creating default accounts...');
    const adminUser = await User.create({
      username: 'ShopEZ Admin',
      email: 'admin@shopez.com',
      password: 'admin123',
      usertype: 'admin',
    });

    const customerUser = await User.create({
      username: 'Alex Mercer',
      email: 'customer@shopez.com',
      password: 'customer123',
      usertype: 'customer',
    });

    const sarahUser = await User.create({
      username: 'Sarah Jenkins',
      email: 'sarah@shopez.com',
      password: 'password123',
      usertype: 'customer',
    });

    console.log('Creating store configuration (Admin collection)...');
    await Admin.create({
      banner:
        'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1600&q=80',
      categories: ['Fashion', 'Electronics', 'Mobiles', 'Groceries', 'Sports-Equipment'],
    });

    console.log('Creating 15 products across 5 categories...');
    const productsData = [
      // Fashion (3)
      {
        title: 'Classic Denim Trucker Jacket',
        description:
          'Timeless washed indigo denim jacket crafted from 100% heavyweight cotton. Features reinforced stitching, dual chest flap pockets, and a tailored fit ideal for everyday layering.',
        mainImg:
          'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=800&q=80',
        carousel: [
          'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1551537482-f2075a1d41f2?auto=format&fit=crop&w=800&q=80',
        ],
        sizes: ['S', 'M', 'L', 'XL'],
        category: 'Fashion',
        gender: 'Men',
        price: 95,
        discount: 20,
        stock: 34,
        reviews: [
          {
            userId: customerUser._id,
            username: customerUser.username,
            rating: 5,
            comment: 'Super comfortable denim quality and fits true to size!',
          },
          {
            userId: sarahUser._id,
            username: sarahUser.username,
            rating: 4,
            comment: 'Great stitching and looks awesome in person.',
          },
        ],
      },
      {
        title: '18K Gold Plated Heritage Bangle',
        description:
          'Elegant minimalist gold-plated cuff bangle designed for special occasions and everyday luxury. Hypoallergenic, tarnish-resistant finish presented in a velvet gift box.',
        mainImg:
          'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800&q=80',
        carousel: [
          'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80',
        ],
        sizes: ['S', 'M', 'Free Size'],
        category: 'Fashion',
        gender: 'Women',
        price: 120,
        discount: 25,
        stock: 6, // Low stock for admin alert demo
        reviews: [
          {
            userId: sarahUser._id,
            username: sarahUser.username,
            rating: 5,
            comment: 'Bought this as a birthday gift for my best friend Emily and she loved it!',
          },
        ],
      },
      {
        title: 'Urban Runner Street Sneakers',
        description:
          'Lightweight breathable knit sneakers engineered with dual-density EVA cushioning for all-day comfort. Sleek silhouette pairs effortlessly with casual or athleisure outfits.',
        mainImg:
          'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
        carousel: [
          'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=800&q=80',
        ],
        sizes: ['S', 'M', 'L', 'XL'],
        category: 'Fashion',
        gender: 'Unisex',
        price: 140,
        discount: 15,
        stock: 28,
        reviews: [
          {
            userId: customerUser._id,
            username: customerUser.username,
            rating: 5,
            comment: 'Cushioning is unreal. Wore them all day walking without any foot fatigue.',
          },
        ],
      },

      // Electronics (3)
      {
        title: 'Studio Pro Wireless Noise-Canceling Headphones',
        description:
          'Flagship over-ear headphones featuring hybrid active noise cancellation, 45-hour battery life, multipoint Bluetooth 5.3, and plush memory foam ear cushions.',
        mainImg:
          'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
        carousel: [
          'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=800&q=80',
        ],
        sizes: ['Free Size'],
        category: 'Electronics',
        gender: 'Unisex',
        price: 299,
        discount: 30,
        stock: 19,
        reviews: [
          {
            userId: customerUser._id,
            username: customerUser.username,
            rating: 5,
            comment: 'ANC blocks out cafe noise completely and the bass is super clean.',
          },
          {
            userId: sarahUser._id,
            username: sarahUser.username,
            rating: 5,
            comment: 'Battery lasts me an entire week of work calls and music.',
          },
        ],
      },
      {
        title: 'ApexBook 14 Ultra-Slim Laptop',
        description:
          'Featherlight aluminum ultrabook with a vivid 2.8K OLED display, 16GB RAM, 512GB NVMe SSD, backlit keyboard, and fast USB-C charging built for creators and developers.',
        mainImg:
          'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80',
        carousel: [
          'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
        ],
        sizes: ['Free Size'],
        category: 'Electronics',
        gender: 'Unisex',
        price: 1199,
        discount: 12,
        stock: 5, // Low stock for admin alert demo
        reviews: [
          {
            userId: customerUser._id,
            username: customerUser.username,
            rating: 5,
            comment: 'Fast boot times, sharp OLED panel, and whisper quiet fans.',
          },
        ],
      },
      {
        title: 'PulseFit Titanium Smart Watch',
        description:
          'Rugged AMOLED smartwatch with continuous heart-rate monitoring, dual-band GPS, SpO2 tracking, 100+ workout modes, and 5ATM water resistance.',
        mainImg:
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
        carousel: [
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80',
        ],
        sizes: ['S', 'M', 'L'],
        category: 'Electronics',
        gender: 'Unisex',
        price: 249,
        discount: 20,
        stock: 42,
        reviews: [
          {
            userId: sarahUser._id,
            username: sarahUser.username,
            rating: 4,
            comment: 'Accurate GPS tracking for morning runs and sleek minimalist watch face.',
          },
        ],
      },

      // Mobiles (3)
      {
        title: 'NovaPhone 15 Pro 256GB',
        description:
          'Next-generation flagship smartphone featuring a 120Hz ProMotion display, triple 48MP computational camera system, ceramic shield glass, and all-day 5G battery.',
        mainImg:
          'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80',
        carousel: [
          'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?auto=format&fit=crop&w=800&q=80',
        ],
        sizes: ['Free Size'],
        category: 'Mobiles',
        gender: 'Unisex',
        price: 999,
        discount: 15,
        stock: 15,
        reviews: [
          {
            userId: customerUser._id,
            username: customerUser.username,
            rating: 5,
            comment: 'Night photography is phenomenal and the 120Hz display feels buttery smooth.',
          },
        ],
      },
      {
        title: 'AirPods Acoustic TWS Earbuds',
        description:
          'True wireless earbuds with spatial audio, 11mm dynamic bass drivers, IPX5 sweat resistance, and wireless charging case delivering 32 hours of total playback.',
        mainImg:
          'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80',
        carousel: [
          'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=800&q=80',
        ],
        sizes: ['Free Size'],
        category: 'Mobiles',
        gender: 'Unisex',
        price: 129,
        discount: 35,
        stock: 60,
        reviews: [
          {
            userId: sarahUser._id,
            username: sarahUser.username,
            rating: 5,
            comment: 'Instant pairing, super compact case, and great value at 35% off.',
          },
        ],
      },
      {
        title: 'Galaxy Edge 5G Smartphone 128GB',
        description:
          'Edge-to-edge AMOLED smartphone powered by an octa-core processor, 65W rapid charging, stereo Dolby speakers, and ultra-wide macro photography suite.',
        mainImg:
          'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80',
        carousel: [
          'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=800&q=80',
        ],
        sizes: ['Free Size'],
        category: 'Mobiles',
        gender: 'Unisex',
        price: 699,
        discount: 18,
        stock: 22,
        reviews: [
          {
            userId: customerUser._id,
            username: customerUser.username,
            rating: 4,
            comment: 'Charges from 0 to 80% in under 30 minutes. Solid midrange champion.',
          },
        ],
      },

      // Groceries (3)
      {
        title: 'Artisan Single-Origin Arabica Coffee Beans (1kg)',
        description:
          'Freshly medium-roasted whole Arabica beans sourced from high-altitude farms. Tasting notes of dark chocolate, toasted hazelnut, and bright citrus finish.',
        mainImg:
          'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=800&q=80',
        carousel: [
          'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=800&q=80',
        ],
        sizes: ['Free Size'],
        category: 'Groceries',
        gender: 'Unisex',
        price: 34,
        discount: 15,
        stock: 85,
        reviews: [
          {
            userId: sarahUser._id,
            username: sarahUser.username,
            rating: 5,
            comment: 'Incredible aroma as soon as you open the bag. Perfect for pour-over and espresso.',
          },
        ],
      },
      {
        title: 'Cold-Pressed Organic Extra Virgin Olive Oil (750ml)',
        description:
          'First cold-pressed Mediterranean organic olive oil rich in antioxidants and polyphenols. Ideal for salad dressings, dipping, and gourmet culinary finishing.',
        mainImg:
          'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=800&q=80',
        carousel: [
          'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=800&q=80',
        ],
        sizes: ['Free Size'],
        category: 'Groceries',
        gender: 'Unisex',
        price: 28,
        discount: 10,
        stock: 50,
        reviews: [
          {
            userId: customerUser._id,
            username: customerUser.username,
            rating: 5,
            comment: 'Smooth peppery flavor and comes securely packaged in dark glass.',
          },
        ],
      },
      {
        title: 'Raw Wildflower Organic Honey Jar (500g)',
        description:
          '100% pure unfiltered raw wildflower honey harvested ethically from pesticide-free meadows. Naturally rich in enzymes, vitamins, and golden floral sweetness.',
        mainImg:
          'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=800&q=80',
        carousel: [
          'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=800&q=80',
        ],
        sizes: ['Free Size'],
        category: 'Groceries',
        gender: 'Unisex',
        price: 22,
        discount: 20,
        stock: 64,
        reviews: [],
      },

      // Sports-Equipment (3)
      {
        title: 'ProMatch Official Size 5 Soccer Ball',
        description:
          'Thermally bonded seamless match soccer ball engineered for superior flight stability, soft touch control, and high durability across grass and turf pitches.',
        mainImg:
          'https://images.unsplash.com/photo-1614632537423-1e6c2e7e0aab?auto=format&fit=crop&w=800&q=80',
        carousel: [
          'https://images.unsplash.com/photo-1614632537423-1e6c2e7e0aab?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?auto=format&fit=crop&w=800&q=80',
        ],
        sizes: ['Free Size'],
        category: 'Sports-Equipment',
        gender: 'Unisex',
        price: 45,
        discount: 22,
        stock: 38,
        reviews: [
          {
            userId: customerUser._id,
            username: customerUser.username,
            rating: 5,
            comment: 'Holds air really well and feels balanced during weekend matches.',
          },
        ],
      },
      {
        title: 'HexCore Adjustable Dumbbell Pair (20kg Set)',
        description:
          'Rubber-coated cast iron hex dumbbells with ergonomic knurled chrome handles. Prevents rolling and protects home gym floors during heavy strength training.',
        mainImg:
          'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=800&q=80',
        carousel: [
          'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80',
        ],
        sizes: ['Free Size'],
        category: 'Sports-Equipment',
        gender: 'Unisex',
        price: 110,
        discount: 25,
        stock: 8, // Low stock for admin alert demo
        reviews: [
          {
            userId: customerUser._id,
            username: customerUser.username,
            rating: 5,
            comment: 'Solid grip, zero rubber odor, and great for home workouts.',
          },
        ],
      },
      {
        title: 'ZenGrip Eco Non-Slip Yoga Mat (6mm)',
        description:
          'High-density TPE yoga and pilates mat with laser-engraved alignment lines, double-sided non-slip texture, and complimentary cotton carrying strap.',
        mainImg:
          'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=800&q=80',
        carousel: [
          'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=800&q=80',
        ],
        sizes: ['Free Size'],
        category: 'Sports-Equipment',
        gender: 'Women',
        price: 52,
        discount: 30,
        stock: 44,
        reviews: [
          {
            userId: sarahUser._id,
            username: sarahUser.username,
            rating: 5,
            comment: 'Great knee cushioning and does not slip even during hot yoga sessions.',
          },
        ],
      },
    ];

    // Compute rating and numReviews from embedded reviews
    const preparedProducts = productsData.map((p) => {
      const numReviews = p.reviews.length;
      const rating =
        numReviews > 0
          ? Math.round((p.reviews.reduce((sum, r) => sum + r.rating, 0) / numReviews) * 10) / 10
          : 4.5;
      return { ...p, rating, numReviews };
    });

    const createdProducts = await Product.insertMany(preparedProducts);

    console.log('Creating 3 sample orders with varied statuses...');
    const pHeadphones = createdProducts[3]; // Studio Pro Wireless Headphones
    const pBangle = createdProducts[1]; // 18K Gold Plated Heritage Bangle
    const pCoffee = createdProducts[9]; // Arabica Coffee Beans

    await Order.insertMany([
      {
        userId: customerUser._id,
        productId: pHeadphones._id,
        name: 'Alex Mercer',
        email: 'customer@shopez.com',
        mobile: '+1 555-0192',
        address: '420 Tech Valley Drive, Apt 4B, San Jose, CA',
        pincode: '95112',
        title: pHeadphones.title,
        description: pHeadphones.description,
        mainImg: pHeadphones.mainImg,
        size: 'Free Size',
        quantity: 1,
        price: pHeadphones.price,
        discount: pHeadphones.discount,
        finalPrice: calcFinalPrice(pHeadphones.price, pHeadphones.discount, 1),
        paymentMethod: 'Credit/Debit Card',
        orderDate: formatDateOffset(-1),
        deliveryDate: formatDateOffset(4),
        orderStatus: 'order placed',
      },
      {
        userId: sarahUser._id,
        productId: pBangle._id,
        name: 'Emily Carter (Gift from Sarah)',
        email: 'sarah@shopez.com',
        mobile: '+1 555-0148',
        address: '88 Blossom Lane, Suite 12, Austin, TX',
        pincode: '73301',
        title: pBangle.title,
        description: pBangle.description,
        mainImg: pBangle.mainImg,
        size: 'M',
        quantity: 1,
        price: pBangle.price,
        discount: pBangle.discount,
        finalPrice: calcFinalPrice(pBangle.price, pBangle.discount, 1),
        paymentMethod: 'UPI',
        orderDate: formatDateOffset(-3),
        deliveryDate: formatDateOffset(2),
        orderStatus: 'in-transit',
      },
      {
        userId: customerUser._id,
        productId: pCoffee._id,
        name: 'Alex Mercer',
        email: 'customer@shopez.com',
        mobile: '+1 555-0192',
        address: '420 Tech Valley Drive, Apt 4B, San Jose, CA',
        pincode: '95112',
        title: pCoffee.title,
        description: pCoffee.description,
        mainImg: pCoffee.mainImg,
        size: 'Free Size',
        quantity: 2,
        price: pCoffee.price,
        discount: pCoffee.discount,
        finalPrice: calcFinalPrice(pCoffee.price, pCoffee.discount, 2),
        paymentMethod: 'Netbanking',
        orderDate: formatDateOffset(-7),
        deliveryDate: formatDateOffset(-2),
        orderStatus: 'delivered',
      },
    ]);

    console.log('Database seeded successfully!');
    console.log(`- Users: 3 (Admin: ${adminUser.email} / admin123, Customer: ${customerUser.email} / customer123)`);
    console.log(`- Products: ${createdProducts.length}`);
    console.log('- Orders: 3');
    console.log('- Admin config: 1 (banner + 5 categories)');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedDatabase();

