# AISANCE Navigation

A Next.js prototype for exploring comfort-aware route selection and hazard visualization. It is a demonstration, not a validated driving aid.

## Local setup

Use a Node.js version supported by the pinned Next.js release (16.2.5) and npm. From the repository root:

```bash
npm ci
npm run dev
```

Open http://localhost:3000. For static checks and a production build:

```bash
npm run lint
npm run build
npm run start
```

The app uses Firebase Authentication and Firestore. The current Firebase client configuration is in [src/lib/firebase.ts](src/lib/firebase.ts). Before testing account creation, use an authorized development Firebase project with email/password and Google sign-in configured as appropriate, and restrict Firestore access to each user's own profile. Do not relax production security rules to make a demo work. Use disposable test accounts and synthetic vehicle details.

## Application map

| Route | Purpose |
| --- | --- |
| / | Landing page |
| /login | Authentication |
| /signup | Account and vehicle registration |
| /waitlist | Post-registration waitlist |
| /dashboard | Authenticated routing and hazard demonstration |

## Data provenance and limitations

The [dashboard](src/app/dashboard/page.tsx) combines several distinct data sources:

| Display | Source |
| --- | --- |
| Address lookup | OpenStreetMap Nominatim |
| Route geometry, duration, distance | Public OSRM routing endpoint, for returned routes |
| Additional routes when OSRM returns fewer than three | Randomly offset copies of the first route, with copied distance and duration |
| Comfort scores and route labels | Fixed demonstration values assigned by route position, not measured or optimized comfort |
| Hazard locations, severity, WRMS and reports | Randomly generated demonstration values near route coordinates |
| Moving vehicle | Timed animation along route coordinates, not live vehicle telemetry |

The [map component](src/components/dashboard/NavMap.tsx) uses Leaflet with CARTO/OpenStreetMap tiles and may request browser geolocation to center the map. Address queries and coordinates are sent to external routing/geocoding services; avoid sensitive locations during testing. The prototype depends on network availability and external service limits.

**Do not use the displayed hazards, comfort scores, synthetic alternatives or simulated vehicle position for real driving decisions.** In particular, the SMOOTHEST label is not evidence of a measured or validated smoother route.

## Manual review checklist (not automated)

- Open the landing page and verify that visiting /dashboard while signed out redirects to /login.
- With a development test account, verify sign-in, sign-out and profile loading.
- Enter two valid public locations and verify route rendering; try an invalid address and check that an error appears.
- Select a route and start/stop the animation. Confirm that the simulated vehicle and hazard display respond.
- Review the behavior with geolocation denied and with routing network access unavailable.

Do not treat this checklist as a completed test report. Record the environment and observed results when executing it.
