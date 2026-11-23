# Portfolio project evidence audit

Date: 2026-11-23
Branch reviewed: `feat/portfolio-experience-upgrade`
Reviewed HEAD: `958c2a72ad4fd33926d520c9410dd13c5556ac75`

This audit separates what is visible in the portfolio from what is verifiable in the linked source repositories. It is intentionally conservative: a screenshot or a repository link alone does not prove that a feature is implemented.

## Ice Cream Panda — source-link mismatch to resolve

The portfolio data currently presents the project as **Ice Cream Panda** and links to:

- https://github.com/Lvc4br/Projetos-PW-ETEC

The repository's current README and tree identify its documented project as **Sorveteria**, with pages `index.html`, `Cardapio.html`, `Feed.html`, `Sobre.html`, styles, images and JavaScript modules. The README describes it as a collaborative, static educational front-end and explicitly says there is no documented backend or persistent order database.

Verified JavaScript modules include:

- `Sorveteria/js/App.js`: slider navigation, thumbnail state, autoplay disabled for reduced-motion preference, responsive menu open/close and Escape handling.
- `Sorveteria/js/Filter.js`: category filters, `aria-pressed` state, transition handling and reduced-motion support.
- `Sorveteria/js/ProductModal.js`: accessible product details dialog, keyboard activation, payment-method selection UI and focus restoration.
- `Sorveteria/js/Feed.js`: client-side post/comment interface. This does not establish server persistence.

**Action required:** confirm whether the Ice Cream Panda screenshots are from this Sorveteria repository, whether the project was renamed, or whether a different repository should be linked. Do not imply that the linked source proves the Ice Cream Panda screenshot until this is reconciled. Do not describe the site as a production e-commerce system.

Source evidence:
- https://github.com/Lvc4br/Projetos-PW-ETEC
- https://github.com/Lvc4br/Projetos-PW-ETEC/tree/main/Sorveteria/js

## Java Fundamentals (ETEC)

The portfolio links to https://github.com/Lvc4br/ETEC-Desenvolvimento-de-Sistemas and labels the work as an academic archive of Java console exercises.

Verified repository structure includes `java/listaA`, `java/listaD`, `java/listaF` and additional exercise folders. A1.java imports `java.util.Scanner`, reads four numeric grades, calculates their arithmetic mean and prints the result. This supports the portfolio's claims about console input, variables, arithmetic and introductory program structure.

A browser-only HTML/CSS/JavaScript sandbox cannot execute Java source code. Any browser interaction inspired by a Java exercise must be labeled as a **Java logic demonstration / JavaScript adaptation**, not as execution of Java itself, unless a Java runtime is actually integrated.

Source evidence:
- https://github.com/Lvc4br/ETEC-Desenvolvimento-de-Sistemas
- https://github.com/Lvc4br/ETEC-Desenvolvimento-de-Sistemas/blob/main/java/listaA/A1.java

## Recommended presentation improvements

1. Resolve the Ice Cream Panda repository/screenshot identity before expanding its case study.
2. For Sorveteria, present the verified slider, filters and accessible product dialog as concrete front-end interactions, while stating that the repository does not document backend or persistent ordering.
3. For Java, show a short source excerpt and explain the input → calculation → output flow. Keep Java source distinct from browser-executable JavaScript demos.
4. Add real screen recordings or GIFs only after capturing the actual project running; do not synthesize recordings and present them as original evidence.
5. Preserve repository attribution and collaborator context where relevant.

## Current implementation boundary

The portfolio's generic CodePlayground contains editable HTML/CSS/JavaScript demonstrations. These are portfolio teaching samples, not embedded builds of the linked Ice Cream Panda or Java repositories. The distinction should remain explicit in copy and UI.
