# Jacob Slojkowski · Portfolio

Personal site for **Jacob Slojkowski, Data Platform Engineer** (Microsoft Fabric · Power BI · SQL Server BI).

Built with **Next.js (App Router)**, **Tailwind CSS**, **Framer Motion**, **Three.js** (the 3D "Approach" section)
and a hand-written Canvas animation in the hero. Contact form email goes through **Resend**.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (also type-checks)
```

The contact form needs one environment variable (in Vercel: *Project → Settings → Environment Variables*):

```
RESEND_API_KEY=...
```

## Edit the content

Almost everything you'd want to change is in **`lib/data.ts`**:

| What | Where in `lib/data.ts` |
| --- | --- |
| Name, email, links, CV path, photo, domain | `site` |
| Rotating words in the hero, hero stats | `heroFocus`, `heroStats` |
| Technology marquee | `marqueeRows` |
| About statement and the three "lenses" | `aboutStatement`, `lenses` |
| Current role, products covered, troubleshooting areas | `currentRole`, `platformProducts`, `troubleshootAreas`, `coverage` |
| Skills grid | `toolkit` |
| Featured projects and earlier builds | `featuredProjects`, `earlierProjects` |
| Timeline | `experience` |
| Certifications (the section appears once the list isn't empty) | `certifications` |
| Footer trademark and disclaimer text | `legal` |

The code samples in the "languages" console are in `lib/snippets.ts`.
The four steps of the 3D "Approach" section are `dataStory` in `lib/data.ts`; the 3D scene itself is
`components/data-story-scene.ts`. Three.js is downloaded once the page has loaded and the browser is idle
(or straight away if a visitor heads for that section), and the scene is prepared in small idle-time steps.
It follows the scroll with a spring, lowers its resolution and then its particle count if frames run long,
and falls back to a plain background where WebGL isn't available or would only run in software.

### Real project screenshots

The featured projects show illustrations drawn in code. To show a real screenshot instead,
put the image in `public/projects/` and set `image` on the project, for example:

```ts
image: "/projects/gryf.png",
```

For phone apps you can show several screens instead: put them in `public/projects/<app>/` and list them
in `screens` (Gryf does this). They appear as a fanned set of phones that cycles on its own; visitors can
tap a phone or a dot to bring it forward.

```ts
screens: [
  { src: "/projects/gryf/today.png", label: "Today" },
  { src: "/projects/gryf/progress.png", label: "Progress" },
],
```

Live and source links: set `liveUrl` / `codeUrl` on the project.

### CV

The **Download CV** button serves `public/MyCV.pdf` (English CV) and the **PL** button next to it serves `public/MyCV-PL.pdf` (Polish CV). Replace a file with the same name to update it.

## Structure

```
app/            layout (fonts, SEO, JSON-LD), page, global styles, icons
components/     one file per section (hero, about, expertise, toolkit, projects, experience, contact)
components/ui/  small reusable effects (magnetic buttons, spotlight cards, tilt, counters, reveal)
lib/            content (data.ts), code samples (snippets.ts), hooks, scroll helpers (story.ts)
types/          small local typings for the parts of Three.js the site uses
actions/        server action that sends the contact-form email
public/         CV, thumbnails, link-preview image (og.png)
```

Animations respect the visitor's *reduce motion* setting, and the hero animation pauses when it is off-screen.
