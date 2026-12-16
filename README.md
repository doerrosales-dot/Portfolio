# Donald Ernst J. Rosales — Portfolio

A professional portfolio site for **Donald Ernst J. Rosales** (Doer), seeded from his resume and featuring live project demos.

## Features

- Resume-based profile, skills, experience, and education
- Featured projects: [QA Dashboard](https://qa-dashboard-h6rp.onrender.com/login) and [Gassy Watch Repair](https://gassy-watch.onrender.com/)
- Signed-in edit mode to update profile content
- Upload and manage documents (PDF and common office files)
- Upload gallery images and set a hero background image
- Postgres-backed persistence when published; local PGlite for development

## Run locally

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:4317](http://127.0.0.1:4317).

Local edit mode uses a simulated signed-in viewer. On the published private/team app, Cursor sign-in is required to edit.

## Scripts

| Command        | Description                                      |
| -------------- | ------------------------------------------------ |
| `npm run dev`  | Start the Next.js dev server on port 4317        |
| `npm run build`| Production build + database migrations           |
| `npm start`    | Serve the production build on port 4317          |
| `npm run lint` | Run ESLint                                       |

## Stack

Next.js, TypeScript, Tailwind CSS, shadcn/ui, Postgres / PGlite.
