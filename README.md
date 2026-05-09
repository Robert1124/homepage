# Yiwen Wu Homepage

Personal homepage for Yiwen Wu, built with React, TypeScript, Vite, GSAP, and custom 2D visual assets.

The site is a portfolio-style homepage with a warm home-scene visual direction, scroll-snapped sections, animated character artwork, a horizontal project gallery, and contact/social links.

## Credits

This project is a customized personal site that borrows structure and interaction ideas from two open-source portfolio projects:

- [MoncyDev/Portfolio-Website](https://github.com/MoncyDev/Portfolio-Website): base portfolio layout, GSAP-driven page flow, and overall section structure.
- [shubh73/devfolio](https://github.com/shubh73/devfolio): project gallery inspiration and card interaction pattern.

The implementation, content, generated character/background images, project cards, and branding in this repository have been customized for Yiwen Wu.

## Features

- Full-screen homepage sections for landing, about, work focus, projects, and contact.
- Scroll snap behavior for the first sections.
- Horizontal project gallery on desktop.
- Custom 2D character and home-scene artwork.
- Project cards for FacePass, Lisdo, Peer Space, and StemPal generated from the live project pages.
- Social links for GitHub, Instagram, and academic/career profile.

## Tech Stack

- React
- TypeScript
- Vite
- GSAP
- CSS

## Getting Started

Install dependencies:

```bash
npm install
```

Run the local dev server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Run lint:

```bash
npm run lint
```

## Project Links

- FacePass: [https://facepass.robertw.me](https://facepass.robertw.me)
- Lisdo: [https://lisdo.robertw.me](https://lisdo.robertw.me)
- Peer Space: [https://peerspace.robertw.me](https://peerspace.robertw.me)
- StemPal: [https://home.stempal.us](https://home.stempal.us)

## Publishing

This folder was originally created from an upstream template repository. If you want to publish it under your own GitHub account, set your own remote:

```bash
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

If your branch is not named `main`, replace `main` with the current branch name.
