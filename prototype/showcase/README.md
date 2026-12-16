# Design system showcase

Run these commands from the repository root.

```sh
bun install --frozen-lockfile
node prototype/showcase/build.mjs
```

Open `prototype/showcase/dist/index.html` locally. The page works offline.

The nine files in `examples/` hold snapshots of the reviewed UI Lab examples. The first example in each group supplies its homepage tile. Edit the templates and `theme.css` together when adopting new kit visuals. The version button follows the UI release in `.release-please-manifest.json`.

The build copies the README image to `dist/cover.png`. For sharing links, pass the site's full base URL with a trailing slash as the build argument. This gives the Open Graph image an absolute URL.

The marker illustrations in `assets/illustrations.svg` are by Gabriel Paquet.
