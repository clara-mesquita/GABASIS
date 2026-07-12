# GABASIS System

GABASIS is an Expo/React Native TypeScript application for GABA route scheduling. It targets Android and web, uses responsive reusable components, and follows the supplied purple/pink brand identity.

## Behavior

- A local `superuser` / `123456` login gates the interface.
- A successful local login opens an anonymous Firebase Authentication session.
- The authenticated shell shows the GABA logo, GABASIS name, home page, side menu, and route schedule feature.
- Route schedules are separated into external/internal routes and dogs/cats.
- Months range from June 2026 through the device's current month.
- Every calendar date is grouped Monday through Sunday and has an optional volunteer and optional note.
- Each saved date is written to a deterministic Firestore document so web and Android clients share the same data.
- If Firebase is not configured, the interface remains accessible but editing is disabled and a configuration notice is shown.

## Technical constraints

- Source identifiers and file names are English.
- User-facing Portuguese copy is centralized in `src/i18n/ptBR.ts`.
- Firebase client values are provided through `EXPO_PUBLIC_FIREBASE_*` environment variables.
- EAS `preview` produces an APK; Expo web export produces the static `dist/` directory for GitHub Pages or Firebase Hosting.
