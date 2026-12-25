# Contributing

Bug reports and pull requests are welcome. Please open an issue before starting work on a new component.

## Pull requests

1. Edit the sources: `tokens.json`, `components.css`, `mercy.js`, `mercy-charts.js` or `examples.mjs`.
2. Run `npm test` and commit the regenerated files.
3. Check the change in all five themes and with the keyboard.
4. Add an entry under "Unreleased" in `CHANGELOG.md`.

## Conventions

- Class names use the prefix `mc-` and follow `block__element--modifier`.
- `components.css` contains no colour values, only `--mc-*` properties.
- Text needs a contrast of at least 4.5:1, controls at least 3:1. The tests check this.
- No runtime dependencies.

Contributions are licensed under the [MIT License](LICENSE).
