# CDMX Conectada

Plataforma integral con datos abiertos de la Ciudad de México.

**Módulos:**
- `/mapa` — Mapa interactivo de 35,350 puntos de acceso WiFi gratuito (clustered).
- `/seguridad` — Mapa de calor de carpetas de investigación PGJ (808k casos) + totales por alcaldía + top 60 colonias con búsqueda.
- `/movilidad` — Afluencia diaria del Metro por línea, top estaciones, tendencia mensual.
- `/zonas` — Ranking de alcaldías por ratio conectividad/seguridad.
- `/alertas` — Suscripción a alertas por zona vía WhatsApp.

**Stack:** Next.js 16 (App Router) + TypeScript + Tailwind · Leaflet + OpenStreetMap · Vercel (hosting + cron) · GitHub.

**Datos:** datos.cdmx.gob.mx (CKAN, licencia CC-BY-4.0). Los JSON procesados viven en `public/data/`.

**Monetización:** plataforma gratuita; alertas por zona por suscripción mensual (contacto manual por WhatsApp).

**Desarrollo:**
```
npm install
npm run dev
```

**Actualización de datos (local):** los JSON de `public/data/` se generan en build time, por lo que un cron en Vercel no puede actualizarlos en runtime. Para refrescar datos:
```
npm run refresh
git add public/data && git commit -m "chore: refresh datos CKAN" && git push
```
Vercel redespliega automáticamente y sirve los nuevos JSON.

**Cron en Vercel:** `/api/refresh` (diario 6:00 UTC) es solo health check de frescura; no modifica archivos servidos. Los datos frescos se obtienen con `npm run refresh` local + commit manual. (Opción B con store externo queda para cuando haya demanda real de datos diarios.)

**Deploy:** push a `master` → Vercel auto-deploy.
