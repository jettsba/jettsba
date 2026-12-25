# jettsba.dev

My portfolio, built as a device with real keys, a small screen and a stack of tools you can take apart. Plain HTML, CSS and JavaScript modules: no framework, no dependencies.

## Run

You need Node 20 or newer, there is nothing to install.

```bash
npm run dev            # http://localhost:5190
npm run dev -- --host  # also opens the site to phones in the same network
npm run build          # puts the finished site into dist
```

`dist` is a set of static files, any static hosting can serve it.

## Deploy

A push to `main` that touches the site builds an image, checks every page in it and switches the server to it. If the new container doesn't start, the previous one comes back. Everything about it is in [`deploy`](../deploy) and [`deploy.yml`](../.github/workflows/deploy.yml).

## Structure

```
scripts/        dev server and build
src/
  index.html    template of every page
  css/          one file per part of the interface
  cv/           CV in two languages, the key opens the one of the current language
  fonts/
  js/
    main.js         start
    render.js       puts screens on the stage and moves between them
    navigation.js   keyboard and swipes
    language.js     switches the language on the live screen
    core/           router, translations, dates, scale, live numbers
    data/           all texts and facts of the site
    components/     parts of the device: keys, screen, menu, gallery
    effects/        rolling digits, turning letters, springs
    views/          four sections: overview, work, timeline, stack
  og/           previews for social networks
  projects/     one folder per project: texts, icon, screenshots
```

## How it works

- **Pages.** The build writes a separate HTML file for every section and project in both languages, with its own meta tags and a text version for search engines. After the first load the router changes screens without reloading.
- **Languages.** Russian lives at `/`, English at `/en/`. Any text is either a string or `{ en, ru }`, and the switch replaces words in place, so an open project or gallery stays where it was.
- **Size.** On a desktop the device is laid out on a canvas and scaled to the window. Phones and small tablets get their own layout.
- **Live numbers.** The stats of Void and the GitHub stars are refreshed at most once an hour. If a source doesn't answer, the last known numbers stay.
- **Motion.** With reduced motion turned on in the system, all movement becomes a plain fade.
