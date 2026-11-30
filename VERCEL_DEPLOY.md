# Vercel Deployment Guide

This guide covers deploying the VTS Portfolio to Vercel.

---

## Prerequisites

- GitHub/GitLab/Bitbucket account
- Vercel account (free tier works)
- Node.js 20+ installed locally

---

## Quick Deploy (One-Click)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FVatsal8103%2FVTS-Portfolio)

---

## Manual Deploy Steps

### 1. Push to Git Repository

```bash
# Initialize git (if not already done)
git init
git add .
git commit -m "Initial commit"

# Create GitHub repo and push
gh repo create VTS-Portfolio --public --source=. --remote=origin --push
```

### 2. Import Project in Vercel

1. Go to [vercel.com/new](https://vercel.com/new)
2. Click "Import Git Repository"
3. Select your repository
4. Click "Import"

### 3. Configure Project Settings

Vercel should auto-detect Next.js. Verify these settings:

| Setting | Value |
|---------|-------|
| Framework Preset | Next.js |
| Build Command | `npm run build` |
| Output Directory | `.next` |
| Install Command | `npm install` |
| Node.js Version | 20.x (or latest LTS) |

### 4. Add Environment Variables

In Vercel project settings → Environment Variables, add:

| Name | Value | Environment |
|------|-------|-------------|
| `NEXT_PUBLIC_SITE_URL` | `https://your-domain.vercel.app` | Production, Preview |
| `NEXT_PUBLIC_SITE_NAME` | `Vatsal Chauhan` | All |
| `CONTACT_EMAIL` | `your-email@example.com` | All |
| `RESEND_API_KEY` | `re_xxxxxxxxxxxx` | Production |
| `EMAIL_FROM` | `Portfolio <onboarding@resend.dev>` | Production |
| `SPOTIFY_CLIENT_ID` | `your-spotify-client-id` | Production |
| `SPOTIFY_CLIENT_SECRET` | `your-spotify-client-secret` | Production |
| `SPOTIFY_REFRESH_TOKEN` | `your-spotify-refresh-token` | Production |

> **Note**: For preview deployments, you can use placeholder values or skip optional variables.

### 5. Deploy

Click "Deploy" - Vercel will build and deploy your site.

---

## Custom Domain Setup

### 1. Add Domain in Vercel

1. Go to Project Settings → Domains
2. Click "Add"
3. Enter your domain (e.g., `vatsalchauhan.dev`)
4. Click "Add"

### 2. Configure DNS

#### Option A: Vercel Nameservers (Recommended)

1. In your domain registrar, set nameservers to:
   - `ns1.vercel-dns.com`
   - `ns2.vercel-dns.com`

2. Vercel will automatically configure DNS records.

#### Option B: External DNS (A/CNAME Records)

**For apex domain (example.com):**
```
Type: A
Name: @
Value: 76.76.21.21
```

**For www subdomain:**
```
Type: CNAME
Name: www
Value: cname.vercel-dns.com
```

### 3. Verify

Vercel will automatically provision SSL certificates. Wait for "Valid Configuration" status.

---

## Environment Variables Reference

### Required

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL for SEO/sitemap | `https://vatsalchauhan.dev` |
| `NEXT_PUBLIC_SITE_NAME` | Site name for metadata | `Vatsal Chauhan` |
| `CONTACT_EMAIL` | Contact form recipient | `hello@vatsalchauhan.dev` |

### Optional - Email (Resend)

| Variable | Description |
|----------|-------------|
| `RESEND_API_KEY` | Resend API key for sending emails |
| `EMAIL_FROM` | Sender email address |

### Optional - Spotify (Now Playing)

| Variable | Description |
|----------|-------------|
| `SPOTIFY_CLIENT_ID` | Spotify app client ID |
| `SPOTIFY_CLIENT_SECRET` | Spotify app client secret |
| `SPOTIFY_REFRESH_TOKEN` | Long-lived refresh token |

### Optional - Analytics

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_GA_ID` | Google Analytics Measurement ID |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | Plausible domain |

---

## Build Optimization

### Image Optimization

Next.js Image Optimization is enabled by default on Vercel. Images are served from Vercel's Edge Network.

Configure allowed domains in `next.config.mjs`:

```javascript
images: {
  remotePatterns: [
    { protocol: 'https', hostname: 'images.unsplash.com' },
    { protocol: 'https', hostname: 'cdn.sanity.io' },
    // Add your image hosts
  ],
}
```

### Font Optimization

Fonts are self-hosted via `next/font` - no external requests.

### Caching

Vercel automatically caches:
- Static assets (1 year)
- HTML pages (based on `revalidate`)
- API responses (configurable)

---

## Preview Deployments

Every push to any branch creates a Preview Deployment:
- Unique URL (e.g., `vts-portfolio-git-feature-xyz.vercel.app`)
- Shares environment variables
- Automatic cleanup on merge

---

## Production Deployment

### Automatic (Recommended)

Push to `main` branch → Automatic production deployment.

### Manual Promotion

1. Go to Vercel Dashboard → Deployments
2. Find preview deployment
3. Click "..." → "Promote to Production"

---

## Monitoring & Analytics

### Vercel Analytics

Enable in Project Settings → Analytics:
- Web Vitals (LCP, FID, CLS)
- Page views
- Geographic data

### Speed Insights

Enable in Project Settings → Speed Insights:
- Real-user performance data
- Core Web Vitals tracking

---

## Troubleshooting

### Build Failures

**TypeScript Errors:**
```bash
# Run locally first
npx tsc --noEmit
```

**Missing Environment Variables:**
- Check all required vars are set in Vercel
- Ensure variables are scoped to correct environments

**Image Optimization Errors:**
- Verify `remotePatterns` in `next.config.mjs`
- Check image URLs are accessible

### Runtime Errors

**Contact Form Not Working:**
- Verify `RESEND_API_KEY` is set
- Check Resend dashboard for delivery status
- Verify domain is verified in Resend

**Spotify Now Playing Not Showing:**
- Verify all 3 Spotify variables
- Check token hasn't expired (refresh tokens are long-lived)
- Verify `/api/now-playing` endpoint works

**Font Loading Issues:**
- Fonts are self-hosted via `next/font`
- Check `app/[locale]/layout.tsx` for font imports

---

## Performance Targets

The site is optimized for:
- **Lighthouse Performance**: ≥90
- **Lighthouse Accessibility**: ≥95
- **Lighthouse SEO**: 100

Verify after deployment:
1. Open Chrome DevTools → Lighthouse
2. Run audit on production URL
3. Check scores meet targets

---

## Rollback

If a deployment has issues:

1. Go to Vercel Dashboard → Deployments
2. Find last working deployment
3. Click "..." → "Promote to Production"

Or via CLI:
```bash
vercel rollback [deployment-url]
```

---

## Useful Commands

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy from CLI
vercel --prod

# View logs
vercel logs [deployment-url]

# List deployments
vercel ls

# Pull env vars locally
vercel env pull .env.local
```

---

## Support

- [Vercel Documentation](https://vercel.com/docs)
- [Next.js Deployment Docs](https://nextjs.org/docs/deployment)
- [Vercel Community](https://github.com/vercel/vercel/discussions)