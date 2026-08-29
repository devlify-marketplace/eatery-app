// prisma/seed.ts
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Admin user
  const adminPassword = await bcrypt.hash('admin123', 12)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@chophouse.com' },
    update: {},
    create: {
      name: 'Chop House Admin',
      email: 'admin@chophouse.com',
      password: adminPassword,
      role: 'ADMIN',
    },
  })

  // Demo customer
  const customerPassword = await bcrypt.hash('customer123', 12)
  await prisma.user.upsert({
    where: { email: 'demo@customer.com' },
    update: {},
    create: {
      name: 'Demo Customer',
      email: 'demo@customer.com',
      password: customerPassword,
      phone: '08012345678',
      role: 'CUSTOMER',
    },
  })

  // Categories
  const categories = await Promise.all([
    prisma.menuCategory.upsert({
      where: { slug: 'eatery' },
      update: {},
      create: { name: 'Eatery', slug: 'eatery', description: 'Full meals and rice dishes', sortOrder: 1 },
    }),
    prisma.menuCategory.upsert({
      where: { slug: 'snacks' },
      update: {},
      create: { name: 'Snacks', slug: 'snacks', description: 'Light bites and finger foods', sortOrder: 2 },
    }),
    prisma.menuCategory.upsert({
      where: { slug: 'drinks' },
      update: {},
      create: { name: 'Drinks', slug: 'drinks', description: 'Soft drinks, juices, water', sortOrder: 3 },
    }),
    prisma.menuCategory.upsert({
      where: { slug: 'combos' },
      update: {},
      create: { name: 'Combos', slug: 'combos', description: 'Meal + drink deals', sortOrder: 4 },
    }),
  ])

  const [eatery, snacks, drinks] = categories

  // Menu items
  const menuItems = [
    // Eatery
    { name: 'Jollof Rice + Chicken', slug: 'jollof-rice-chicken', price: 2500, categoryId: eatery.id, isFeatured: true, isSpicy: true, prepTime: 15, description: 'Party-style smoky jollof with grilled chicken' },
    { name: 'Fried Rice + Turkey', slug: 'fried-rice-turkey', price: 2800, categoryId: eatery.id, isFeatured: true, prepTime: 15, description: 'Nigerian fried rice with tender turkey' },
    { name: 'Egusi Soup + Eba', slug: 'egusi-soup-eba', price: 2000, categoryId: eatery.id, prepTime: 10, description: 'Rich egusi with assorted meat and eba' },
    { name: 'Pepper Soup (Catfish)', slug: 'catfish-pepper-soup', price: 3500, categoryId: eatery.id, isSpicy: true, prepTime: 20, description: 'Hot and spicy catfish pepper soup' },
    { name: 'Shawarma (Chicken)', slug: 'shawarma-chicken', price: 2200, categoryId: eatery.id, isFeatured: true, prepTime: 8, description: 'Grilled chicken wrap with veggies and sauce' },
    // Snacks
    { name: 'Puff Puff (6 pcs)', slug: 'puff-puff', price: 500, categoryId: snacks.id, prepTime: 5, description: 'Soft, sweet Nigerian puff puff' },
    { name: 'Meat Pie', slug: 'meat-pie', price: 700, categoryId: snacks.id, isFeatured: true, prepTime: 5, description: 'Flaky pastry filled with spiced minced meat' },
    { name: 'Spring Rolls (4 pcs)', slug: 'spring-rolls', price: 1200, categoryId: snacks.id, prepTime: 8, description: 'Crispy fried spring rolls with dipping sauce' },
    { name: 'Samosa (3 pcs)', slug: 'samosa', price: 900, categoryId: snacks.id, isSpicy: true, prepTime: 5, description: 'Fried pastry with spiced potato filling' },
    { name: 'Suya (100g)', slug: 'suya', price: 1500, categoryId: snacks.id, isSpicy: true, isFeatured: true, prepTime: 10, description: 'Grilled spiced beef skewers' },
    // Drinks
    { name: 'Coca-Cola (50cl)', slug: 'coca-cola-50cl', price: 400, categoryId: drinks.id, prepTime: 1, description: 'Cold Coca-Cola' },
    { name: 'Fanta Orange (50cl)', slug: 'fanta-50cl', price: 400, categoryId: drinks.id, prepTime: 1, description: 'Chilled Fanta Orange' },
    { name: 'Sprite (50cl)', slug: 'sprite-50cl', price: 400, categoryId: drinks.id, prepTime: 1, description: 'Cold Sprite' },
    { name: 'Zobo Drink (50cl)', slug: 'zobo-50cl', price: 500, categoryId: drinks.id, isFeatured: true, prepTime: 1, description: 'Fresh chilled zobo with ginger' },
    { name: 'Chapman', slug: 'chapman', price: 800, categoryId: drinks.id, isFeatured: true, prepTime: 3, description: 'Classic Nigerian Chapman cocktail' },
    { name: 'Malt Drink', slug: 'malt-drink', price: 500, categoryId: drinks.id, prepTime: 1, description: 'Chilled Malta Guinness' },
    { name: 'Water (75cl)', slug: 'water-75cl', price: 200, categoryId: drinks.id, prepTime: 1, description: 'Cold table water' },
  ]

  for (const item of menuItems) {
    await prisma.menuItem.upsert({
      where: { slug: item.slug },
      update: {},
      create: item,
    })
  }

  console.log('✅ Database seeded successfully!')
  console.log(`   Admin: admin@chophouse.com / admin123`)
  console.log(`   Customer: demo@customer.com / customer123`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
