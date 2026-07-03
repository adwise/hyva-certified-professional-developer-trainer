<a href="https://www.adwise.nl/">
    <img src="https://cdn.adwise.nl/hosted_files/github/logo.webp" alt="Adwise" title="Adwise" align="right" height="50" />
</a>

# Hyvä Certified Professional Developer Trainer

An interactive study app for preparing for the **Hyvä Certified Professional Developer** certification.

Try it here:

https://adwise.github.io/hyva-certified-professional-developer-trainer/

I originally built this for my own study sessions, then made it public in case it helps other developers working towards the certification too.

> **Unofficial study aid:** this project is not affiliated with, endorsed by, or maintained by Hyvä.

## What it is

The trainer helps you work through the certification topics, test your knowledge, and revisit weak spots before taking the real exam.

It is based on the public Hyvä exam overview and uses Hyvä documentation as its source material, including the public documentation search index:

https://docs.hyva.io/search/search_index.json

The app targets the **Hyvä Theme v1.3.18** exam blueprint:

- 60 questions
- 90 minutes
- 67% pass mark

The readiness checks in this trainer are intentionally stricter than the real pass mark, so you have a safer margin before booking the exam.

## Features

- **Learn** — exam topics broken down into focused objectives, with examples for PHP, layout XML, Tailwind CSS, Alpine.js, JavaScript and templates.
- **Practice** — a question bank with instant feedback and explanations.
- **Weak-spot drill** — resurfaces objectives and questions you miss most often.
- **Mock exam** — 60 questions, 90-minute timer, and topic weighting based on the real exam blueprint.
- **Dashboard** — tracks reading progress, objective mastery and mock exam results.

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

## Readiness target

The real exam pass mark is 67%. This trainer marks you as ready when you:

1. Read all objective lessons.
2. Reach at least 80% rolling accuracy on every objective.
3. Pass two full mock exams at 80% or higher.

## Running locally

This is a plain static web app: HTML, CSS and JavaScript only.

You can either open `index.html` directly in your browser or run a small local web server:

```bash
python3 -m http.server 8777
```

Then open:

```text
http://localhost:8777/
```

There is no backend and no build step. Your progress is stored only in your browser's `localStorage`.

## Contributing

Feedback, corrections and improvements are welcome. If you spot something inaccurate, unclear or missing, feel free to open an issue or pull request.

Useful contribution ideas:

- improve explanations
- add or refine practice questions
- update content when the exam blueprint changes
- improve accessibility or mobile usability
- add better links back to relevant Hyvä documentation
