# Deployment Guide — Vercel + Cloudflare + Namecheap

Complete setup to get your Bites & Sips eatery app live with a custom domain,
CDN, DDoS protection, and automatic deploys from GitHub.

---

## Overview

```
User → Cloudflare (CDN + WAF) → Vercel (Next.js) → Supabase (DB)
                                                  → Cloudinary (images)
GitHub push → Vercel auto-deploy
```

---

## Step 1 — Prepare your codebase

### 1.1 Push to GitHub
```bash
cd eatery-app
git init
git add .
git commit -m "Initial commit"
gh repo create eatery-app --private --push
# or: git remote add origin https://github.com/YOUR_USER/eatery-app.git && git push -u origin main
```

### 1.2 Make sure .env.local is in .gitignore
```bash
cat .gitignore | grep env  # should show .env.local
```
Never commit real secrets to GitHub.

---

## Step 2 — Set up Supabase

1. Go to https://supabase.com → New project
2. Choose a region close to Nigeria (e.g. **eu-west-1** is closest, or **us-east-1**)
3. Copy your connection string from: Settings → Database → Connection string → URI
   - It looks like: `postgresql://postgres:[PASSWORD]@db.[REF].supabase.co:5432/postgres`
4. Copy your API keys from: Settings → API
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`

### 2.1 Push the schema
```bash
# In your local eatery-app directory
DATABASE_URL="postgresql://postgres:PASSWORD@db.REF.supabase.co:5432/postgres" \
  npx prisma db push

# Then seed
DATABASE_URL="postgresql://postgres:PASSWORD@db.REF.supabase.co:5432/postgres" \
  npm run db:seed
```

---

## Step 3 — Deploy to Vercel

### 3.1 Install Vercel CLI
```bash
npm i -g vercel
vercel login
```

### 3.2 Deploy
```bash
cd eatery-app
vercel
```
Answer the prompts:
- Set up and deploy: **Y**
- Which scope: your account
- Link to existing project: **N**
- Project name: `eatery-app`
- Directory: `./` (current)
- Override settings: **N**

### 3.3 Add environment variables to Vercel

Go to https://vercel.com → Your project → Settings → Environment Variables

Add ALL variables from your `.env.local.example`:

| Key | Value |
|-----|-------|
| `DATABASE_URL` | Your Supabase connection string |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key |
| `NEXTAUTH_SECRET` | Run: `openssl rand -base64 32` |
| `NEXTAUTH_URL` | `https://yourdomain.com` |
| `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` | Paystack public key |
| `PAYSTACK_SECRET_KEY` | Paystack secret key |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `NEXT_PUBLIC_APP_URL` | `https://yourdomain.com` |

Apply to: **Production**, **Preview**, **Development**

### 3.4 Redeploy after adding env vars
```bash
vercel --prod
```

You'll get a URL like `eatery-app.vercel.app` — test it fully before adding your custom domain.

---

## Step 4 — Set up Cloudflare

### 4.1 Create Cloudflare account
Go to https://cloudflare.com → Sign up (free plan is fine)

### 4.2 Add your site
1. Click **Add a Site**
2. Enter your domain (e.g. `bitesandsips.com.ng`)
3. Choose **Free** plan
4. Cloudflare will scan your existing DNS records — review them
5. Cloudflare gives you **two nameservers**, e.g.:
   ```
   aria.ns.cloudflare.com
   ben.ns.cloudflare.com
   ```
   Copy these — you'll need them in Namecheap.

---

## Step 5 — Update Namecheap DNS to Cloudflare

1. Log into https://namecheap.com → Domain List → Manage your domain
2. Go to **Nameservers** section
3. Select **Custom DNS**
4. Enter the two Cloudflare nameservers from Step 4
5. Save

DNS propagation takes 5–30 minutes. Cloudflare will email you when it's active.

---

## Step 6 — Add your domain to Vercel

### 6.1 In Vercel dashboard
1. Go to your project → Settings → Domains
2. Click **Add Domain**
3. Enter your domain: `bitesandsips.com.ng`
4. Also add `www.bitesandsips.com.ng`

Vercel will show you a CNAME value like:
```
cname.vercel-dns.com
```

### 6.2 In Cloudflare DNS
1. Go to your Cloudflare dashboard → DNS → Records
2. Add a **CNAME** record:
   - Type: `CNAME`
   - Name: `@` (root domain) or `www`
   - Target: `cname.vercel-dns.com`
   - Proxy status: **Proxied** (orange cloud — this enables Cloudflare CDN)
3. For `www`, add another CNAME:
   - Name: `www`
   - Target: `cname.vercel-dns.com`
   - Proxy: **Proxied**

### 6.3 SSL
- In Cloudflare: SSL/TLS → Overview → Set to **Full (strict)**
- Vercel handles the SSL certificate automatically
- Cloudflare adds another layer of TLS in front

---

## Step 7 — Configure Cloudflare for security

Since you have a cybersecurity background, here are the settings worth enabling:

### 7.1 WAF (Web Application Firewall)
Security → WAF → Enable the **Cloudflare Managed Ruleset**

Add a custom rule to block bad bots:
```
(cf.client.bot) and not (cf.verified_bot_category in {"Search Engine Crawlers"})
Action: Block
```

### 7.2 Rate limiting
Security → WAF → Rate limiting rules

Rule 1 — Protect login endpoint:
```
Field: URI Path
Operator: equals
Value: /api/auth/callback/credentials

Requests: 5
Period: 1 minute
Action: Block (duration: 10 minutes)
```

Rule 2 — Protect register:
```
URI Path equals /api/auth/register
Requests: 3 per minute
Action: Block for 10 minutes
```

Rule 3 — Protect payment webhook (only allow Paystack IPs):
```
URI Path equals /api/payment/webhook
AND NOT IP Source Address in {
  52.31.139.75/32
  52.49.173.169/32
  52.214.14.220/32
}
Action: Block
```
> Paystack's current IP ranges: https://paystack.com/docs/payments/webhooks#ip-whitelisting

### 7.3 Bot Fight Mode
Security → Bots → Enable **Bot Fight Mode** (free)
This blocks most automated scraping and credential stuffing.

### 7.4 Under Attack Mode (for emergencies)
Security → Overview → Under Attack Mode
Only enable this if you're under active DDoS. It adds a 5-second JS challenge.

### 7.5 Page rules — Cache static assets
Rules → Page Rules → Create Rule:
```
URL pattern: yourdomain.com/_next/static/*
Cache Level: Cache Everything
Edge Cache TTL: 1 month
```

### 7.6 Redirect www → root (or root → www)
Rules → Page Rules:
```
URL: www.yourdomain.com/*
Forwarding URL: 301 → https://yourdomain.com/$1
```

---

## Step 8 — Configure Paystack for production

1. In Paystack dashboard → Settings → API Keys:
   - Switch from Test to **Live** keys
   - Update `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` and `PAYSTACK_SECRET_KEY` in Vercel

2. Settings → Webhooks:
   - Add: `https://yourdomain.com/api/payment/webhook`
   - Events: `charge.success`, `refund.processed`, `refund.failed`

3. Settings → Preferences:
   - Callback URL: `https://yourdomain.com/api/payment/verify`

---

## Step 9 — Set up Cloudinary

1. Create account at https://cloudinary.com (free tier: 25GB storage)
2. Dashboard → copy Cloud name, API Key, API Secret
3. Add to Vercel env vars (Step 3.3)

### Image upload preset (for admin menu management)
1. Settings → Upload → Add upload preset
2. Name: `eatery-menu`
3. Signing mode: **Unsigned** (for direct browser uploads)
4. Folder: `eatery/menu`
5. Save the preset name — add it as `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` in Vercel

---

## Step 10 — Auto-deploy from GitHub

Vercel already connected to your GitHub repo in Step 3.
Every `git push` to `main` triggers a production deploy automatically.

```bash
# Make a change, then:
git add .
git commit -m "Update menu item prices"
git push origin main
# → Vercel deploys in ~60 seconds
```

Preview deploys: every PR gets its own URL like `eatery-app-git-feature-xyz.vercel.app`

---

## Step 11 — Post-deploy checklist

Test all these after going live:

- [ ] Homepage loads at your domain
- [ ] Can register a new account
- [ ] Can log in / log out
- [ ] Menu page loads with items
- [ ] Can add to cart, proceed to checkout
- [ ] Paystack popup opens, test payment completes
- [ ] Order confirmation page appears with success banner
- [ ] Admin dashboard loads at `/admin`
- [ ] Admin can change order status
- [ ] Admin can add/edit/delete menu items
- [ ] PWA install prompt appears on mobile
- [ ] SSL padlock shows in browser
- [ ] Cloudflare proxy shows in DNS (orange cloud)

---

## Useful commands

```bash
# Check Vercel deployment logs
vercel logs

# Redeploy production manually
vercel --prod

# Open Prisma Studio on production DB
DATABASE_URL="your-supabase-url" npx prisma studio

# Tail Vercel function logs
vercel logs --follow

# Check environment variables
vercel env ls
```

---

## Ongoing costs (approximate)

| Service | Free tier | Paid |
|---------|-----------|------|
| Vercel | 100GB bandwidth, hobby | $20/mo Pro |
| Supabase | 500MB DB, 2GB storage | $25/mo Pro |
| Cloudflare | Unlimited bandwidth, basic WAF | $20/mo Pro (advanced WAF) |
| Cloudinary | 25GB storage | $89/mo Plus |
| Paystack | Free to integrate | 1.5% + ₦100 per transaction |

For a new eatery, the free tiers of everything are enough to start.
