# Luv2SeeUCry

[View portfolio](https://luv2seeucry.github.io/portfolio/) · [Recruiter mode](https://luv2seeucry.github.io/portfolio/recruiter.html) · [Download résumé](Dhruv-Mehta-Resume.pdf)

![Luv2SeeUCry developer portfolio](assets/portfolio-preview.jpg)

I’m Dhruv Mehta, a full-stack developer from Surat, India. I build web apps with Django and React, and I use Python and JavaScript to automate work for online communities.

This portfolio uses HTML, CSS and vanilla JavaScript. It includes an interactive project gallery, an experience and education timeline, a one-page résumé and a customizable interface with four starting themes, two hidden themes, reduced motion, cursor effects and an optional original synth loop, *Orbit After Dark*.

Press **Ctrl+K** or **⌘ K** or tap the search icon to find a project, select a skill, change themes or download the résumé. The floating player shares playback and volume controls with Settings. Music is off by default.

Each project has an overview, a live demo and an interactive architecture diagram. Choose an action in the demo, then follow the highlighted path in Architecture to see how it works.

Press the backtick key or select **Terminal** to explore the portfolio. Try `help`, `projects`, `impact` or `resume`. The terminal recognizes a fixed set of commands and runs entirely in the browser. **Recruiter mode** opens a printable profile with project links, results, experience, education and contact details.

## Projects

| Project | What it does |
| --- | --- |
| [Auto Approval Bot](https://luv2seeucry.github.io/portfolio/#auto-approval-bot) | [@DynastyAutoAcceptorBot](https://t.me/DynastyAutoAcceptorBot) processes Telegram join requests with instant approval, delays, visible photo checks and private confirmation. |
| Screenshot Bot | Extracts video frames, reads metadata and samples a random 30-second clip. |
| Digest Poster Bot | Generates anime posters using saved font, theme and aspect ratio preferences. |
| Dynasty Index Bot | Uses JavaScript and SQLite on Telegram Serverless to find titles, process requests and issue temporary invites. |
| Violet Group Bot | Archived. Helped admins moderate chats and gave members tools for media, stickers and discovery. |
| AuraBooks | Creates PDF invoices and tracks their progress from draft to payment. |

The demos run in the browser, independently of Telegram. Video files selected in the Screenshot Bot demo stay in the browser. Playback and frame extraction depend on browser codec support.

## Project statistics

The project explorer, terminal (try `stats index`), project details and recruiter page all read the same aggregate reports. Users are counted separately for each bot. Violet is an archive. Digest runs on demand and counts each successful poster delivery, including alternate exports.

`impact-config.js` contains the public HTTPS Worker origin only. Leave it empty to use the 1 January 2027 snapshot. Violet's last recorded figures are undated. The browser listens on `/live` and can fall back to `GET /stats` if WebSockets fail. Only connected Index and Approval reports less than five minutes old qualify as live. A disconnected browser retains the last measurements. Server credentials belong outside this repository.

The chart uses the latest report for each date in India. It shows cumulative users or posters and daily approval counts. Empty slots are missing observations. A partial day shows the count at the most recent sync. The helix represents the selected total, sampling at most 2,400 points. It pauses off screen and respects reduced motion.

## Run locally

From the folder containing `index.html`, start a static server with Python 3.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

On Windows, you can use `py -m http.server 8000 --bind 127.0.0.1`. Open [the local preview](http://127.0.0.1:8000/) and press Ctrl+C in the terminal when finished. The site needs no build step, database or bot credentials.

## Maintain the portfolio

- Edit page content, navigation, timeline and sharing metadata in `index.html`. Project details live in `app.js`.
- The join request simulator, catalog, poster editor and video demo use `approval.js`, `dynasty.js`, `digest.js` and `frames.js`.
- `architecture.js` describes the project flows. `commands.js` builds the searchable palette from the page and project data.
- `launch.js` and `launch.css` show the opening skyline on the homepage. Skip it with Escape or replay it from the command palette. Reduced motion and direct links into the portfolio bypass the intro.
- `preferences.js` and `motion.js` control personalization and animation. The CSS files handle the layout, responsive styles and project views.
- Open [Lost in Night City](404.html) to preview the custom error page. If you move this site to a different GitHub Pages project, update the base path in `404.html` to match.
- `secrets.js` saves theme discoveries in the visitor’s browser. Resetting preferences keeps discovered themes available.
- Replace `Dhruv-Mehta-Resume.pdf` to update all résumé links. Keep the file name unchanged.
- The header, player and intro share `assets/eye.svg`. The loading screen fits the entire 16:9 `intro-skyline.webp` within every viewport, including portrait phones.
- The `assets` folder contains artwork, smaller versions for mobile, audio, icons and a 1200 × 630 social card. Font licenses are in `assets/fonts`.

## Hosting

Serve this directory as static files with `index.html` at the root. When changing hosts, replace `https://luv2seeucry.github.io/portfolio/` in `index.html`, `recruiter.html`, `robots.txt` and `sitemap.xml` with the final site URL, including any project path and the trailing slash.

[GitHub](https://github.com/Luv2SeeUCry) · [LinkedIn](https://www.linkedin.com/in/dhruv-mehta3010/) · [Telegram](https://t.me/Luv2SeeUCry)
