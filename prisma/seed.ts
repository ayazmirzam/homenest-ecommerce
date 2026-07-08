import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const CATEGORIES = [
  { name: "Kitchen Organizer", slug: "kitchen-organizer", order: 1, description: "Trays, bins, and racks that bring order to cabinets, drawers, and counters." },
  { name: "Bathroom Organizer", slug: "bathroom-organizer", order: 2, description: "Caddies and sets for towels, toiletries, and countertop clutter." },
  { name: "Closet Organizer", slug: "closet-organizer", order: 3, description: "Panels and bins that turn any closet into a calmer space." },
  { name: "Laundry Basket", slug: "laundry-basket", order: 4, description: "Sturdy, good-looking baskets for sorting and carrying laundry." },
  { name: "Shoe Rack", slug: "shoe-rack", order: 5, description: "Entryway racks that keep footwear tidy and on display." },
  { name: "Under Sink Organizer", slug: "under-sink-organizer", order: 6, description: "Pull-out systems that make full use of awkward cabinet depth." },
  { name: "Storage Containers", slug: "storage-containers", order: 7, description: "Airtight, stackable containers for pantry staples and dry goods." },
];

const PRODUCTS = [
  { name: "Bamboo Kitchen Organizer Tray", category: "kitchen-organizer", price: 38, material: "Bamboo", blurb: "Modular bamboo tray with adjustable dividers for utensils and spices.", featured: true },
  { name: "Modular Kitchen Organizer Set", category: "kitchen-organizer", price: 52, material: "Powder-coated steel", blurb: "Stackable steel bins that fit cabinets and drawers of any depth." },
  { name: "Woven Bathroom Organizer Caddy", category: "bathroom-organizer", price: 34, material: "Seagrass", blurb: "Hand-woven caddy for towels, toiletries, and everyday essentials." },
  { name: "Ceramic Bathroom Organizer Set", category: "bathroom-organizer", price: 46, material: "Stoneware ceramic", blurb: "Three-piece set for soap, brushes, and countertop clutter." },
  { name: "Cedar Closet Organizer Panel", category: "closet-organizer", price: 64, material: "Cedar wood", blurb: "Wall-mounted panel with pegs and shelves for a calmer closet.", featured: true },
  { name: "Linen Closet Organizer Bins", category: "closet-organizer", price: 58, material: "Linen-cotton blend", blurb: "Set of three soft-sided bins that fold flat when not in use." },
  { name: "Canvas Laundry Basket", category: "laundry-basket", price: 42, material: "Waxed canvas", blurb: "Sturdy canvas basket with leather handles, holds two loads." },
  { name: "Woven Laundry Basket Duo", category: "laundry-basket", price: 68, material: "Water hyacinth", blurb: "Nesting pair for sorting lights and darks in one corner." },
  { name: "Oak Shoe Rack", category: "shoe-rack", price: 128, material: "Solid oak", blurb: "Three-tier entryway rack that holds up to nine pairs.", featured: true },
  { name: "Stackable Shoe Rack", category: "shoe-rack", price: 86, material: "Recycled polymer", blurb: "Expandable shelves that grow with your entryway." },
  { name: "Under Sink Pull-Out Organizer", category: "under-sink-organizer", price: 54, material: "Steel wire", blurb: "Sliding drawer that makes full use of awkward cabinet depth." },
  { name: "Under Sink Caddy System", category: "under-sink-organizer", price: 48, material: "Powder-coated steel", blurb: "Two-tier caddy for cleaning supplies and sponges." },
  { name: "Glass Storage Containers, Set of 6", category: "storage-containers", price: 72, material: "Borosilicate glass", blurb: "Airtight pantry containers with bamboo lids.", featured: true },
  { name: "Stackable Storage Containers", category: "storage-containers", price: 56, material: "Frosted acrylic", blurb: "Clear-front bins for pantry staples and dry goods." },
];

function slugify(input: string): string {
  return input.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");
}

async function main() {
  console.log("Seeding HomeNest database...");

  // --- Admin user -----------------------------------------------------
  const adminEmail = process.env.ADMIN_EMAIL || "admin@homenest.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "ChangeMe123!";
  const hashedPassword = await bcrypt.hash(adminPassword, 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: process.env.ADMIN_NAME || "Admin",
      email: adminEmail,
      password: hashedPassword,
      role: "ADMIN",
    },
  });
  console.log(`Admin user ready: ${adminEmail}`);

  // --- Categories -------------------------------------------------------
  const categoryMap = new Map<string, string>();
  for (const cat of CATEGORIES) {
    const created = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description, order: cat.order },
      create: cat,
    });
    categoryMap.set(cat.slug, created.id);
  }
  console.log(`Seeded ${CATEGORIES.length} categories`);

  // --- Products -----------------------------------------------------
  for (const p of PRODUCTS) {
    const slug = slugify(p.name);
    const categoryId = categoryMap.get(p.category);
    if (!categoryId) continue;
    await prisma.product.upsert({
      where: { slug },
      update: {
        name: p.name,
        price: p.price,
        material: p.material,
        description: p.blurb,
        blurb: p.blurb,
        categoryId,
        isFeatured: !!p.featured,
      },
      create: {
        name: p.name,
        slug,
        description: p.blurb,
        blurb: p.blurb,
        price: p.price,
        stock: 25,
        material: p.material,
        categoryId,
        isFeatured: !!p.featured,
        images: [],
      },
    });
  }
  console.log(`Seeded ${PRODUCTS.length} products`);

  // --- Banners -----------------------------------------------------
  const banners = [
    { title: "New Season Organization", subtitle: "Elevated storage for every room", buttonText: "Shop All Products", linkUrl: "/shop", imageUrl: "", order: 1 },
    { title: "Free Shipping, Always", subtitle: "On every order, no minimum", buttonText: "Learn More", linkUrl: "/contact", imageUrl: "", order: 2 },
  ];
  for (const b of banners) {
    const existing = await prisma.banner.findFirst({ where: { title: b.title } });
    if (!existing) {
      await prisma.banner.create({ data: b });
    }
  }
  console.log(`Seeded banners`);

  // --- Site settings -----------------------------------------------------
  await prisma.siteSetting.upsert({
    where: { id: "main" },
    update: {},
    create: {
      id: "main",
      siteName: "HomeNest",
      siteTagline: "Home & Living",
      heroTitle: "A calmer home, thoughtfully arranged.",
      heroSubtitle:
        "Elevated storage and organization pieces for every room — from kitchen to closet — made to be seen, not hidden.",
      heroButtonText: "Shop All Products",
      storyTitle: "Made with care, kept simple.",
      storyDescription:
        "Every HomeNest piece is chosen for honest materials and quiet design — organization that feels like part of the room, not an afterthought.",
      aboutContent:
        "HomeNest started with a simple frustration: most storage products are designed to be hidden away, as if needing to stay organized were something to be ashamed of. We wanted pieces worth leaving out. Each collection is built around honest materials — bamboo, cedar, stoneware, woven fiber — chosen for how they age, not just how they photograph.",
      contactEmail: "hello@homenest.com",
      contactHours: "Mon - Fri, 9am - 6pm",
      shippingReturnsText: "Free shipping on all orders. 30-day returns.",
      footerText: "Thoughtful organization for a calmer home. Designed to be seen, built to last.",
      metaTitle: "HomeNest | Home Organization & Storage",
      metaDescription:
        "Elevated storage and organization pieces for every room, from kitchen to closet. Shop bamboo, cedar, and ceramic organizers at HomeNest.",
    },
  });
  console.log("Site settings ready");

  // --- Demo customer account ---------------------------------------------
  const demoEmail = "demo@homenest.com";
  const demoPassword = "DemoPass123!";
  const demoCustomer = await prisma.customer.upsert({
    where: { email: demoEmail },
    update: {},
    create: {
      name: "Demo Customer",
      email: demoEmail,
      password: await bcrypt.hash(demoPassword, 10),
      phone: "555-0100",
    },
  });
  const existingAddress = await prisma.address.findFirst({ where: { customerId: demoCustomer.id } });
  if (!existingAddress) {
    await prisma.address.create({
      data: {
        customerId: demoCustomer.id,
        label: "Home",
        fullName: "Demo Customer",
        address: "123 Market Street",
        city: "Austin",
        zip: "73301",
        country: "United States",
        isDefault: true,
      },
    });
  }
  console.log(`Demo customer ready: ${demoEmail} / ${demoPassword}`);

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
