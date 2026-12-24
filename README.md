# React + Vite

## Supabase Storage media

Copy `.env.example` to `.env.local` and set the project URL and **anon/public**
key from the Supabase project settings:

```env
VITE_SUPABASE_URL=https://vghcityxxjjlwllydooh.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

Never put a service-role key in a `VITE_` variable. Vite exposes `VITE_`
variables in the browser. Restart the Vite dev server after changing `.env.local`.

The page lists files recursively from the public `Images` and `Videos` buckets.
The anonymous role needs `SELECT` access to Storage objects, and the buckets
must be public for their generated public URLs to load. Supported images include
AVIF, GIF, JPEG, PNG, SVG and WebP; supported videos include MP4, M4V, MOV, OGV,
OGG and WebM. New uploads are discovered on a 60-second refresh and when the
browser tab becomes active. Filenames and folder names containing terms such
as `hero`, `banner`, `teacher`, `tajweed`, `qaida`, `hifz` or `translation` are
used to select relevant media for page sections.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
