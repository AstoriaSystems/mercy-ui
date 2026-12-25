# Contributing

Bug reports and pull requests are welcome. Please open an issue before you start work on a new component, so that we can agree on the scope first.

This project follows a [Code of Conduct](CODE_OF_CONDUCT.md). Security issues are reported as described in [SECURITY.md](SECURITY.md).

## Setup

Requires Node.js 20.19 or later.

```sh
git clone https://github.com/AstoriaSystems/mercy-ui.git
cd mercy-ui
npm install
```

| Command                  | Description                                            |
| ------------------------ | ------------------------------------------------------ |
| `npm run build`          | Builds `dist/` and the generated documentation         |
| `npm test`               | Type check, build and unit tests                       |
| `npm run test:browser`   | Browser tests, first run `npx playwright install` once |
| `npm run lint`           | Checks formatting and code                             |
| `npm run format`         | Formats all files                                      |
| `node scripts/serve.mjs` | Serves the example pages on port 4000                  |
| `npm run package`        | Creates the release archives, requires `zip`           |

## Project structure

| Path             | Content                                                 |
| ---------------- | ------------------------------------------------------- |
| `tokens.json`    | Colours, accents, spacing, sizes and fonts              |
| `src/styles`     | Stylesheet, one file per component family               |
| `src/components` | Behaviour, one module per component                     |
| `src/charts`     | Charts                                                  |
| `src/examples`   | Markup and script of every example in the documentation |
| `examples`       | Complete pages                                          |
| `scripts`        | Build                                                   |
| `tests`          | Unit tests and browser tests                            |
| `skill/mercy-ui` | Agent skill                                             |

Generated files are `docs/components.md`, `skill/mercy-ui/assets` and `skill/mercy-ui/references/components.md`. Do not edit them by hand, but commit them with your change.

## Pull requests

1. Create a branch from `main`.
2. Add or update tests and, for new components, an example in `src/examples`.
3. Run `npm test`, `npm run test:browser` and `npm run lint`.
4. Check the change in all five themes and with the keyboard.
5. Add an entry to `CHANGELOG.md`.

Keep pull requests small and limited to one topic.

## Conventions

- Class names use the prefix `mc-` and follow `block__element--modifier`.
- Files in `src/styles` contain no colour values, only `--mc-*` properties.
- Text needs a contrast of at least 4.5:1, controls at least 3:1. The tests check this.
- Every function that can be operated with the mouse also works with the keyboard.
- No runtime dependencies.
- Exported functions have a documentation comment. Other comments explain why, not what.
- Source files start with this header, which a test checks. Add your name to the authors of files you change substantially:

  ```js
  // Copyright (c) 2021-2026 Astoria Systems GmbH.
  // Authors: CrunkFX, MGS, Line
  // Licensed under the MIT License.
  ```

## Versions

This project follows [Semantic Versioning](https://semver.org). Class names, custom properties, `data-mc-*` attributes and exported functions are the public interface.

Contributions are licensed under the [MIT License](LICENSE).
