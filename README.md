# Fatcamp 🔥

En peppig vikt-, mat- och träningsapp för två kompisar på väg mot maj 2027.
Webbapp (PWA) som läggs på iPhonens hemskärm: **https://thunrosanna-cmyk.github.io/fatcamp/**

- **Idag**: kalorimål som räknas ut från nuvikt → målvikt till måldatum, loggning per måltid, steg
- **Träning**: veckomål för pass, fri loggning av extra aktiviteter
- **Vikt**: kilo kvar, dagar kvar, kurva mot planen
- **Recept**: fyra nya recept varje vecka
- **Vi två**: se varandras framsteg och skicka pepp
- **Push**: påminnelser om mat och träning, och när kompisen peppar eller tränar

## Teknik
- Vite + React, hostas på GitHub Pages (`.github/workflows/deploy.yml`)
- Supabase för konton och delad data (`supabase/schema.sql`)
- Push skickas varje timme av GitHub Actions (`.github/workflows/reminders.yml`, `scripts/send-reminders.mjs`)
- Steg skickas från iPhone-appen Genvägar till `rpc/log_steps`

## Utveckla
```
npm install
npm run dev
```
Utan `.env`-värden körs appen lokalt utan konto.
