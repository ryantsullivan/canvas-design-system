# canvas-design

The shared design system of the canvas plugins (`@canvas/design`): tokens, bundled fonts, icons, React
components, the Claude-collaboration patterns, the gallery with its screenshot and axe harness, and
the brand kit format (`@canvas/design/kit`). The repository is the package: consumers import its
TypeScript and CSS sources through `package.json` `exports`, so there is no build step.

## Layout

- `tokens/`: the neutral DTCG tokens. `pnpm tokens` writes `src/styles/tokens.css` from them.
- `src/`: components, patterns and styles. `src/kit/`: the brand kit module (see `docs/KITS.md`).
- `home/`: the page of every file in a project, which the engine carries and serves at `/k/home/`. After
  changing it, or a part of `src/` that it uses, run `pnpm home:page` and commit what that writes.
- `gallery/`: every component and pattern in both themes; `e2e/`: the screenshot and axe suite and
  the reusable harness (`@canvas/design/testing`).
- `test/`: unit tests (vitest), including the AA contrast checks and the kit fixture.
- `docs/PRINCIPLES.md` is the experience contract every canvas follows, `docs/UX-STANDARD.md` what each part
  of the screen does, `docs/UX-REVIEW.md` the review a canvas passes before it is done, and `docs/KITS.md` the
  kit format.
- `engine/`: the shared Rust engine every canvas links (MCP server, page server, live documents,
  rendering, embeds, the per-project hub). Read `engine/ARCHITECTURE.md` before changing it.
  `engine/crates/canvas-calc` is spreadsheet calculation, linked only by canvases that depend on it;
  `src/calc/` loads its WebAssembly build in a page. `engine/crates/canvas-metrics` works out metrics
  (`docs/METRICS.md`), linked the same way, and `src/metrics/` loads it in a page.
  `engine/crates/canvas-model` reads and writes the model file that all canvases share (`docs/MODEL.md`).
  `engine/crates/canvas-tsx` compiles TSX and
  writes direct edits back into it, linked the same way. `engine/crates/canvas-look` draws a React
  artboard to a PNG with no browser. After changing its `js/`, run `pnpm look:runtime`.
  `engine/crates/canvas-browser` opens a page in the machine's browser, unseen, for pictures of it.
  `engine/crates/canvas-motion` reads and writes the timelines of animated scenes and renders them
  (`docs/MOTION.md`). `src/motion/` plays them, in a page and in the renderer. After changing either
  one's JavaScript, run `pnpm look:runtime`.
  `engine/crates/canvas-sound` mixes the sound of a clip (`docs/SOUND.md`).
  `engine/crates/canvas-chart-file` is how a chart is saved, for every canvas alike (`docs/CHARTS.md`).
  `engine/crates/canvas-chart-callouts` finds the points of its callouts, their words and their places.
  `engine/crates/canvas-chart` draws charts as SVG from those settings, and `src/charts/` loads it in a page.
  See `docs/CHARTS.md`, "How it is drawn".
  `engine/crates/canvas-talk` has comment threads and the hook that wakes Claude for one.
  `engine/crates/canvas-source` reads data files (CSV, JSON, Parquet, Excel), with `canvas-values` and `canvas-data`
  below it, and `canvas-tables` makes them into tables for the metrics engine.
  `engine/crates/step-run` runs SQL steps on DuckDB, keeps their rows and hands results over, and
  `engine/crates/step-plan` is the list of steps it takes (`docs/STEP-RUN.md`). Both know nothing of a canvas.
  Their tests need DuckDB once: `node plugin/duckdb.mjs`.
- `plugin-icons/`: the icon of each canvas plugin, one matching set (see `README.md`).
- `plugin/`: what the plugins share outside the page: the file that starts the engine on each system, the
  release and check scripts, and the helper with which tests start an engine. Plain JavaScript with types in
  comments and no packages, since canvases run it as it is. `docs/PLUGIN.md` explains it, and how a plugin
  ships for Linux and Windows.
- `docs/README-TEMPLATE.md`: the format every canvas plugin's README follows.
- `THIRD-PARTY-NOTICES.txt`: the licences of what the repo itself holds of other people. After a change to a built
  script, the home page, a font or `engine/patches`, run `pnpm notices`. A test fails when it is out of date.
- `consumers.json` and `scripts/release.mjs`: the plugins that vendor this repo, and the release
  script that tags main and opens an update pull request in each one.

## Rules

- Pure JavaScript dependencies only (WebAssembly is fine); no native modules, nothing fetched at run
  time. Pin exact versions and commit `pnpm-lock.yaml`.
- Keep the AA contrast test (`test/tokens.test.ts`) green in both themes. If a colour changes, change
  the JSON in `tokens/` and run `pnpm tokens`; never edit `src/styles/tokens.css` by hand.
- `src/kit/` is pure TypeScript with no DOM or Node APIs, so a Node server can import it. The lint
  config enforces this.
- Write user-facing copy (UI text, error messages, docs) in plain, calm sentences, sentence case, with
  no exclamation marks.
- Keep `dc-` class names and exported names stable; products and their tests select on them.
- Run `pnpm check` before pushing (format, lint, types, unit tests). End-to-end:
  `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium pnpm test:e2e` locally. Never run `playwright install`
  locally; CI installs its own Chromium.
- After a deliberate visual change, run `pnpm test:e2e --update-snapshots`, look at every new image,
  and commit them with the change; then run the CI workflow by hand with `update-snapshots` on the
  branch so CI commits its own set (`e2e/__screenshots__/linux-ci/`).
- Release by bumping `version` in `package.json` (and the engine's in
  `engine/crates/canvas-engine/Cargo.toml` when it changed) in a pull request, then running
  `node scripts/release.mjs` on main. Consumers vendor a tag, never a branch.
- Engine (Rust): pure-Rust crates only, so the musl build stays static; nothing fetched at run time.
  Run `cargo fmt --check`, `cargo clippy --all-targets -- -D warnings` and `cargo test` in `engine/`
  before pushing. A change to `EmbedRef`, `EmbedRequest` or `EmbedView` bumps `EMBED_CONTRACT`, except a
  new optional field that an older engine can leave out without showing something wrong; a change two
  running engines could not share bumps the engine's minor version.
- Never name specific companies, brands or work environments in code, docs, tests or commits. Write
  "a brand pack" or "a sandboxed, ephemeral cloud dev environment" instead.
