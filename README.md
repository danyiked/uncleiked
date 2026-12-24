# Daniel Ikediashi

A personal portfolio built with Next.js, TypeScript, Three.js and GSAP. The page is statically generated and the font, project previews and résumé are served locally. No database or API keys are needed.

## Run locally

```sh
npm ci
npm run dev
```

Open the Local URL printed by Next.js. If port 3000 is busy, Next.js usually selects 3001. A second development server in this same checkout will report a lock at `.next/dev/lock`. Use the running server, or stop it with Ctrl+C in the terminal that launched it before restarting.

## Update the portfolio

- Edit projects, experience, tools and the email address in `src/lib/portfolio.ts`.
- Edit the introduction and biography in `src/components/sections/Hero.tsx` and `About.tsx`. Update profile links in `src/components/Socials.tsx`.
- Each project uses a desktop screenshot at `public/work/<id>.webp` and a phone screenshot at `public/work/<id>-phone.webp`. Match the framing to 1440 × 950 and 400 × 840 respectively. Set `inDevelopment: true` to label an unfinished project while keeping its preview link available.
- The three work views live in `src/components/sections/Work.tsx`. Adjust the scroll animation there and the device placement and backdrops in `src/app/work.css`.
- The downloadable résumé is in `public/Daniel-Ikediashi-Resume.pdf`. The public edition omits personal phone numbers and certificate scans.
- The interactive cube lives in `src/components/three`. Drag or use arrow keys to turn it, click or press Enter to twist the layers, and press Home to reset. Without WebGL 2 the page displays `public/cube.webp`.
- The introduction and toolkit share the models in `src/components/three/logos.ts`. Edit the cast and duration in `Intro.tsx`. The 5.7-second introduction runs on visits and refreshes, including links to individual sections. It skips reduced motion and devices without WebGL 2.
- Add a tool to a group in `src/lib/portfolio.ts` and provide its vector outline in `src/lib/marks.ts`. The reel uses a custom model when one is available and renders the remaining marks on rounded tiles. The outlines use [Simple Icons 11.15.0](https://github.com/simple-icons/simple-icons/tree/11.15.0) (CC0) and custom artwork.
- Experience entries use the `art` field to choose their preview from `public/experience`. The fashion entry reuses the shirt from `public/work`.
- If the production domain changes, update the metadata base URL in `src/app/layout.tsx` and the portfolio link in the résumé.

## Check a release

```sh
npm run lint
npm run build
npm run start -- --port 4317
```

The production preview runs on [localhost:4317](http://localhost:4317). Check the project dialogs, visit links, résumé download and both colour themes. Scroll down from the hero to see the showcase expand. Test switching views, swiping across projects and using the arrow keys. With reduced motion enabled, the showcase should stay full size, the slideshow should stop and the cube should wait for input.

Check that refreshing a scrolled page plays the intro before revealing the previous position. Escape skips the intro. In the work showcase, Next, Previous, arrow keys and swipes should each start a fresh 11-second autoplay interval. Swipe through the toolkit models or select a tool by name. Focus a role to preview the artwork, then press Enter to open its description. On phones the artwork appears inside the expanded role.
