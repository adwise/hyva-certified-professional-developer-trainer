<a href="https://www.adwise.nl/">
    <img src="https://cdn.adwise.nl/hosted_files/github/logo.webp" alt="Adwise" title="Adwise" align="right" height="50" />
</a>

# Hyvä Certified — Professional Developer Trainer

A self-contained study app for the **Hyvä Professional Developer** certification
(exam built for Hyvä Theme **v1.3.18** · 60 questions · 90 min · **67% to pass**).

It is built from the public exam blueprint and Hyvä documentation, and it
intentionally uses a stricter readiness gate than the real exam.

> Unofficial study aid. This project is not affiliated with or endorsed by Hyvä.

## Open the app

- **GitHub Pages:** https://adwise.github.io/hyva-certified-professional-developer-trainer/
- **Locally:** double-click `index.html`
- **Local web server:**

  ```bash
  python3 -m http.server 8777
  # then open http://localhost:8777/
  ```

The app is plain HTML, CSS and JavaScript. There is no build step and no backend.
Progress is stored only in your browser's `localStorage`.

## What's inside

- **Learn** — 8 exam topics broken into the blueprint objectives, with code
  snippets for PHP, layout XML, Tailwind config, Alpine/JS and CSS.
- **Practice** — a 95-question bank with instant feedback and explanations.
- **Weak-spot drill** — spaced repetition for questions and objectives you miss.
- **Mock exam** — 60 questions, a 90-minute timer, real topic weighting and a
  per-topic review.
- **Dashboard** — exam-readiness tracking based on reading progress, objective
  mastery and mock exam results.

## Readiness gate

The real exam pass mark is 67%. This trainer only marks you ready when you:

1. Read all 25 objective lessons.
2. Reach at least 80% rolling accuracy on every objective.
3. Pass two full mock exams at 80% or higher.

## Topic weighting

| # | Topic | Weight |
|---|-------|-------:|
| 1 | Layout XML, Blocks & View Models | 10% |
| 2 | Templates | 7% |
| 3 | Themes | 5% |
| 4 | Compatibility Modules | 13% |
| 5 | Tailwind CSS and Hyvä | 14% |
| 6 | Alpine.js and JavaScript | 23% |
| 7 | Frontend Performance | 9% |
| 8 | Hyvä Features | 19% |

## Deploying to GitHub Pages

This repository is configured as a static GitHub Pages site served from the
`main` branch root. Push changes to `main` and GitHub Pages publishes them at:

https://adwise.github.io/hyva-certified-professional-developer-trainer/

The site works from a project path such as
`/hyva-certified-professional-developer-trainer/` because all asset URLs are
relative and routing uses URL hashes.

## Repository hygiene

Only the static app files are needed for the public repo:

- `index.html`
- `app.css`
- `app.js`
- `data/*.js`
- `.nojekyll`

Local reference material, generated archives, macOS metadata and app-bundle build
outputs are ignored by `.gitignore`.
