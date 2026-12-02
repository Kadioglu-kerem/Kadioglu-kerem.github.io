# Kerem Kadıoğlu — personal website

[Visit the website](https://kadioglu-kerem.github.io/).

A bilingual CV website with separate pages for education and internships, projects, skills, recognition, interests and contact. The content follows Kerem’s supplied CV and selected public profile details.

## Local preview

```sh
python3 -m http.server 8770
```

Open `http://localhost:8770/`. Static HTML, CSS and JavaScript; no dependencies or build step.

## Features

- Turkish and English; remembers the visitor’s language locally. Direct `?lang=tr` and `?lang=en` links also work.
- Keyboard-operated profile, skills and interest tabs; native expandable project and internship details.
- Email, phone, GitHub and LinkedIn links, clipboard feedback and a two-page English CV download.
- Responsive layout, visible keyboard focus, reduced-motion support and subtle pointer response on compatible devices.

The six sections appear in this order: education, projects, skills, recognition, interests and contact. A photo gallery can be added when real photographs are available.

The [Field Shift website](https://kadioglu-kerem.github.io/field-shift/) and its project source are separate from this personal website.

## Files and hosting

`portfolio.css` defines the design, `portfolio.js` handles interactions, `portfolio-i18n.js` stores both language dictionaries and `language-init.js` selects the language before rendering. GitHub Pages publishes the `main` branch from the repository root. `.nojekyll` preserves the static files.

## Type and artwork

Lora headings and DM Sans body text are hosted locally. Their SIL Open Font License files are included in `assets/`. Icons, lettermarks and the basketball illustration are original SVG artwork. No stock portraits or placeholder photographs are used.
