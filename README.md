# Landlords Junction Properties

**Landlords Junction Properties** is a property stewardship company based in Bulawayo, Zimbabwe.

**Tagline:** Trusted steward of property wealth  
**Motto:** Steward property wealth with trust and discipline

We protect and grow property wealth through disciplined advice, ethical execution, and accountable service — treating every property as a lasting asset, not inventory.

This repository is the company website and agent portal.

## What it does

**Public website**
- Browse homes, apartments, land, commercial property, and farms for sale or to let
- Search by suburb, city, price, and property type across Bulawayo and beyond
- Meet the agents and explore area guides
- Read stewardship-minded market insights
- Enquire about a property, get in touch, or request a market assessment

**Managed in SegmiQ** (`/login`)
- Landlords Junction Admin runs the company: properties, team, inquiries, and website leads
- Agency runs the organisation: plan, support access, and the agency relationship

## Tech stack

- [Next.js](https://nextjs.org/) (App Router) + TypeScript + Tailwind CSS
- [Supabase](https://supabase.com/) — database, authentication, and image storage
- [SegmiQ](https://segmiq.com) — Landlords Junction admin and agency management, plus website lead intake

## Getting started

```bash
npm install
cp .env.local.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Add your Supabase keys to `.env.local`, then run the SQL in [`supabase/migrations/001_initial.sql`](supabase/migrations/001_initial.sql) in the Supabase SQL Editor.  
Optional demo data: `node scripts/seed-supabase.mjs`

Without Supabase credentials, the public site still runs on built-in demo listings.

### SegmiQ (Landlords Junction admin and agency)

The site does not keep its own admin. `/login` opens two SegmiQ desks:

- **Landlords Junction Admin** — company manager (`/client/dashboard`)
- **Agency** — platform operators, on the Landlords Junction organisation

1. In SegmiQ, open the Landlords Junction Properties organisation (`business_type = real_estate`, `agency_managed`). The seed is `scripts/seed-landlords-junction.sql` in the SegmiQ repo. Manager: `admin@landlordsjunction.co.zw`.
2. Add agents with phones that match the website agent profiles (used when an enquiry is assigned).
3. Set each listing `external_reference` to the website property **slug**.
4. In **Website Leads**, generate the website key (`sk_live_…`).
5. Add to `.env.local`:

```
SEGMIQ_API_URL=https://your-segmiq-host
SEGMIQ_APP_URL=https://your-segmiq-host
SEGMIQ_WEBSITE_API_KEY=sk_live_…
```

The public site reads approved SegmiQ listings from `GET /api/external-catalogue` when `SEGMIQ_API_URL` and `SEGMIQ_WEBSITE_API_KEY` are set. Until then the pages show sample stock. Sold and let properties stay in SegmiQ.

`/login` then signs each desk into SegmiQ. Website forms still forward enquiries there.

## Project layout

| Path | Purpose |
|------|---------|
| `src/app` | Pages (home, properties, agents, areas, news, contact, sell, dashboard) |
| `src/components` | UI building blocks |
| `src/lib` | Brand constants, data queries, auth helpers, Supabase clients |
| `supabase/` | Database migration and seed SQL |

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run start` | Run the production server |
| `npm run lint` | Run ESLint |

## Licence

Private project for Landlords Junction Properties.
