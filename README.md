# Hyvä Certified — Professional Developer Trainer

A self-contained study app for the **Hyvä Professional Developer** certification
(exam built for Hyvä Theme **v1.3.18** · 60 questions · 90 min · **67% to pass**).

It is built straight from the official exam blueprint and the Hyvä documentation,
and it deliberately won't tell you you're ready until you're reliably scoring
**well above** the real pass mark.

## Run it

**Easiest:** double-click **`start.command`** (it serves the folder locally and opens your browser).

**Or** just double-click **`index.html`** — the app is plain HTML/JS with no build step
and runs straight from the file system.

**Or** from a terminal:

```bash
cd hyva-exam-trainer
python3 -m http.server 8777
# then open http://localhost:8777/index.html
```

Your progress (lessons read, mastery, exam history) is saved in the browser's
`localStorage`, so use the same browser to resume.

## What's inside

- **Learn** — every one of the 8 exam topics, broken into the exact blueprint
  objectives, taught in depth with copy-able code snippets (PHP, layout XML,
  Tailwind config, Alpine/JS, CSS).
- **Practice** — the full **95-question** bank with instant feedback and a full
  explanation after every answer. A **weak-spot drill** uses spaced repetition to
  resurface what you keep missing.
- **Mock exam** — 60 questions, a 90:00 timer, sampled by the real topic weighting,
  with a per-topic breakdown and full answer review.
- **Dashboard** — an *exam-readiness* meter gated on three things: read every
  lesson, master every objective (≥80% rolling accuracy), and pass two mock exams
  at ≥80%.

## The "you won't fail" mechanism

The real exam needs 67%. This trainer's readiness gate is intentionally stricter:

1. Read all 25 objective lessons.
2. Reach ≥80% rolling accuracy on **every** objective.
3. Pass **two** full mock exams at **≥80%**.

Clear all three and the real 67% bar becomes a formality.

## Topic weighting (matches the exam)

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

> Content is grounded in the Hyvä docs as of mid-2026. The exam targets v1.3.18
> (Tailwind **v3**-era config). Where the current docs have moved on to Tailwind v4,
> lessons flag the split — study the v3 framing for this exam.
