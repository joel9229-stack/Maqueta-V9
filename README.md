# SneakerLab Control

Proyecto Next.js listo para desplegar en Vercel.

## Correr local

```bash
npm install
npm run dev
```

## PostHog

Este ZIP ya deja la integración manual lista para Next.js App Router con `posthog-js`.
Solo debes crear `.env.local` con estas variables y replicarlas en Vercel:

```bash
NEXT_PUBLIC_POSTHOG_KEY=tu_project_key
NEXT_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com
```

Si quieres usar el wizard oficial de PostHog desde tu máquina, corre en la carpeta del proyecto:

```bash
npx -y @posthog/wizard@latest
```

## Imágenes

Las fotos están en `public/products`.
