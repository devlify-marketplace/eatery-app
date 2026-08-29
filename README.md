# 🍽️ Bites & Sips — Eatery Web App

A full-stack Next.js eatery ordering platform with PWA support, real-time order tracking, admin dashboard, and Paystack payment integration.

---

## ✨ Features

- **Customer app** — Browse menu by category, cart, checkout, order tracking
- **Admin dashboard** — Orders queue, menu management, analytics
- **PWA** — Installable on mobile, works offline
- **Auth** — Register/login with NextAuth.js (JWT)
- **Payments** — Paystack (cards, USSD, bank transfer)
- **Real-time** — Supabase realtime for live order updates
- **Image uploads** — Cloudinary for menu item photos
- **Roles** — CUSTOMER, STAFF, ADMIN

---

## 🗂️ Project Structure

```
src/
├── app/
│   ├── page.tsx              ← Homepage
│   ├── menu/                 ← Menu page
│   ├── cart/                 ← Cart page
│   ├── checkout/             ← Checkout page
│   ├── orders/               ← Order history & tracking
│   ├── admin/                ← Admin dashboard
│   │   ├── orders/           ← Orders management
│   │   └── menu/             ← Menu CRUD
│   ├── auth/
│   │   ├── login/
│   │   └── register/
│   └── api/
│       ├── auth/             ← NextAuth + register
│       ├── orders/           ← Order CRUD
│       └── menu/             ← Menu CRUD
├── components/
│   ├── layout/Navbar.tsx
│   ├── menu/MenuClient.tsx
│   └── cart/
├── lib/
│   ├── db.ts                 ← Prisma singleton
│   ├── auth.ts               ← NextAuth config
│   └── utils.ts              ← Helpers
├── store/
│   └── cart.ts               ← Zustand cart store
└── types/index.ts            ← TypeScript types

prisma/
├── schema.prisma             ← Database schema
└── seed.ts                   ← Sample data
```

---

## 🚀 Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Set up environment variables
```bash
cp .env.local.example .env.local
# Fill in your values (Supabase, Paystack, Cloudinary, NextAuth)
```

### 3. Set up the database
```bash
npm run db:push       # Push schema to your PostgreSQL
npm run db:generate   # Generate Prisma client
npm run db:seed       # Seed with sample data
```

### 4. Run dev server
```bash
npm run dev
```

Visit http://localhost:3000

---

## 🔑 Demo Credentials (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@eatery.com | admin123 |
| Customer | customer@test.com | customer123 |

---

## 🌍 Deployment

### Vercel (recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

Add all `.env.local` variables to Vercel dashboard → Settings → Environment Variables.

### Cloudflare + Namecheap Setup
1. In Namecheap: change nameservers to Cloudflare's
2. In Cloudflare: add CNAME record pointing to `cname.vercel-dns.com`
3. In Vercel: add your custom domain

---

## 💳 Paystack Integration

1. Create account at paystack.com
2. Get your test/live keys from Settings → API Keys
3. Add to `.env.local`:
   ```
   NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY=pk_...
   PAYSTACK_SECRET_KEY=sk_...
   ```
4. Use `@paystack/inline-js` on checkout page for popup payment

---

## 📱 PWA Setup

The app is PWA-ready. To generate app icons:
```bash
# Use a tool like https://realfavicongenerator.net
# Place icons in /public/icons/ at the sizes listed in manifest.json
```

---

## 🛡️ Security Notes

Since you have a cybersecurity background, consider adding:
- Rate limiting on auth endpoints (e.g. `upstash/ratelimit`)
- CSRF protection (NextAuth handles this for auth routes)
- Input validation with Zod on all API routes
- Honeypot fields on registration form
- Cloudflare WAF rules for your domain

---

## 📦 Key Dependencies

| Package | Purpose |
|---------|---------|
| `next` 14 | Framework |
| `prisma` | Database ORM |
| `next-auth` | Authentication |
| `supabase-js` | Realtime + storage |
| `zustand` | Cart state |
| `react-hot-toast` | Notifications |
| `cloudinary` | Image uploads |
| `next-pwa` | PWA support |
| `zod` | Schema validation |
