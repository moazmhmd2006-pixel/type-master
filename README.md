# TYPE MASTER – Typing Speed Academy

منصة تعلّم الكتابة السريعة بالعربية والإنجليزية · React 19 + TypeScript + Tailwind CSS 4 + Vite.
A bilingual (AR/EN, RTL/LTR) touch-typing platform: speed tests, 108-text library, 16 graded lessons,
daily plan with streaks and badges, statistics, accounts, and an admin dashboard.

## Run locally / التشغيل محليا

```bash
npm install
npm run dev        # http://localhost:5173
```

Production build / النسخة النهائية:

```bash
npm run build      # outputs ./dist  (type-checks first)
npm run preview    # serve ./dist locally on http://localhost:4173
```

Requires Node 20+.

## Deploy / النشر

The app is a static site (HashRouter, `base: './'`), so **any static host works with no server rules**:

- **Netlify / Vercel / Cloudflare Pages**: build command `npm run build`, publish directory `dist`.
- **GitHub Pages**: push `dist/` to the `gh-pages` branch (or use an Action that runs the build).
- **Any web server**: upload the contents of `dist/`.

## Accounts & admin / الحسابات والإدارة

Everything is stored in the browser's LocalStorage (no server needed). Passwords are salted + hashed (PBKDF2-SHA256).

Default admin (created on first run): `admin@typemaster.local` / `Admin@12345`
**Change this password immediately** from *Profile → Change password* (an admin banner reminds you until you do).

> ⚠️ With LocalStorage the "admin" role is a convenience for a single device. Anyone who can open the browser
> dev tools on that device can edit local data. For a public launch with real, shared accounts and a site-wide
> admin, add a backend (below). Normal users can never reach `/admin` – it is guarded in the router.

## Adding a backend later / إضافة قاعدة بيانات لاحقا

All persistence goes through three small modules, so swapping LocalStorage for an API is localized:

| File | Responsibility | Replace with |
|---|---|---|
| `src/lib/storage.ts` | `read / write / remove` key-value store | `fetch` calls to your API |
| `src/lib/auth.ts` | users, hashing, login | Auth provider (Supabase, Firebase, Auth.js…) |
| `src/context/AppContext.tsx` | per-user results/favorites/goals, text catalogue | load/save through the API |

Suggested tables: `users`, `results`, `favorites`, `lessons_progress`, `badges`, `texts`, `categories`.

## Project structure

```
src/
  data/        texts.ts (108 texts) · words.ts · meta.ts (categories, difficulty levels)
  lib/         typing.ts (WPM/CPM/accuracy + stats) · generate.ts · layouts.ts (AR/EN keyboards, fingers)
               lessons.ts · daily.ts · badges.ts · auth.ts · storage.ts · share.ts
  context/     AppContext.tsx (settings, auth, catalogue, per-user data)
  components/  Runner (test engine) · TextView · Keyboard · ResultView · Layout · ui
  pages/       Home · Dashboard · TestPage · Library · Levels · Daily · Stats · Profile · Settings · Admin · Auth
```

## Metrics / كيف تُحسب النتائج

- **Word = 5 characters** (spaces included) – the standard that makes Arabic and English comparable.
- **WPM** = (correct characters ÷ 5) ÷ minutes · **Raw WPM** = (all typed characters ÷ 5) ÷ minutes · **CPM** = correct characters ÷ minutes.
- **Accuracy** = (keystrokes − mistakes) ÷ keystrokes. A mistake stays counted even if you fix it with Backspace.
- Typed text can never exceed the target, and wrong characters are never counted as correct.
- The timer starts on the first keystroke; timed tests end exactly at the limit.

## Notes

- Fonts (Cairo, Inter, JetBrains Mono) load from Google Fonts; the app falls back to system fonts offline.
- Set your OS keyboard layout to Arabic for Arabic tests. Arabic-Indic digits are accepted for numbers.
- Backup: *Settings → Export / Import* (credentials are never exported).
