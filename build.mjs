// tokens.json + components.css -> dist/mercy.css
import { readFileSync, writeFileSync, copyFileSync, mkdirSync } from 'node:fs';
import { examples, groups } from './examples.mjs';
const t = JSON.parse(readFileSync('tokens.json'));
const name = (k) => ({ text: 'text-1' })[k] ?? k;
const vars = (th) => Object.entries(th).filter(([k]) => k !== 'scheme').map(([k, v]) => `--mc-${name(k)}: ${v};`).join(' ') + ` color-scheme: ${th.scheme}; --mc-shadow: 0 12px 24px -8px rgb(4 16 22 / ${th.scheme === 'dark' ? '.6' : '.2'}), 0 2px 6px -2px rgb(4 16 22 / ${th.scheme === 'dark' ? '.45' : '.12'});`;
const only = (o) => Object.entries(o).map(([k, v]) => `--mc-${k}: ${v};`).join(' ');
const accents = Object.entries(t.accents);
const fixed = [
  ...Object.entries(t.radius).map(([k, v]) => `--mc-radius-${k}: ${v};`),
  ...Object.entries(t.space).map(([k, v]) => `--mc-space-${k}: ${v};`),
  ...Object.entries(t.size).filter(([k]) => k !== 'row').map(([k, v]) => `--mc-size-${k}: ${v};`),
  ...Object.entries(t.font).map(([k, v]) => `--mc-font-${k}: ${v};`),
  `--mc-row: ${t.size.row};`, '--mc-control: 30px;', '--mc-text: .8125rem;',
].join(' ');
const css = `/*! Mercy UI ${t.version} | by Astoria Systems | MIT */
:root { ${fixed} }
:root, [data-mc-theme="light"] { ${vars(t.themes.light)} }
@media (prefers-color-scheme: dark) { :root:not([data-mc-theme]) { ${vars(t.themes.dark)} } }
${['soft', 'warm', 'dim', 'dark'].map((k) => `[data-mc-theme="${k}"] { ${vars(t.themes[k])} }`).join('\n')}
:root, [data-mc-theme] { --mc-ring: 0 0 0 1px var(--mc-line); }
${accents.map(([k, a]) => `[data-mc-accent="${k}"] { ${only(a.light)} }`).join('\n')}
@media screen { ${accents.map(([k, a]) => `[data-mc-accent="${k}"]:is([data-mc-theme="dim"], [data-mc-theme="dark"]) { ${only(a.dark)} }`).join('\n  ')} }
@media screen and (prefers-color-scheme: dark) { ${accents.map(([k, a]) => `:root[data-mc-accent="${k}"]:not([data-mc-theme]) { ${only(a.dark)} }`).join('\n  ')} }
[data-mc-radius="none"] { --mc-radius-control: 0px; --mc-radius-card: 0px; }
[data-mc-radius="round"] { --mc-radius-control: 8px; --mc-radius-card: 12px; }
${[110, 120, 130].map((n) => `[data-mc-scale="${n}"] { --mc-zoom: ${n / 100}; zoom: ${n / 100}; }`).join('\n')}
[data-mc-density="comfortable"] { --mc-row: 40px; --mc-control: 38px; --mc-text: .9375rem; }
@media (pointer: coarse) { :root { --mc-row: 44px; --mc-control: 44px; --mc-text: .9375rem; } }
@media print { :root, [data-mc-theme] { ${vars(t.themes.light)} } }

${readFileSync('components.css', 'utf8')}`;
mkdirSync('dist', { recursive: true });
writeFileSync('dist/mercy.css', css);
copyFileSync('mercy.js', 'dist/mercy.js');
copyFileSync('mercy-charts.js', 'dist/mercy-charts.js');
copyFileSync('tokens.json', 'dist/tokens.json');

// docs and skill
const block = (lang, code) => `\`\`\`${lang}\n${code}\n\`\`\`\n`;
const reference = `<!-- Generated from examples.mjs by build.mjs. Do not edit. -->
# Components

${Object.entries(groups).map(([id, title]) => `## ${title}\n\n${examples.filter((e) => e.group === id).map((e) => `### ${e.name}\n\n${e.text.replace(/<\/?code>/g, '`')}\n\n${block('html', e.html())}${e.js ? `\n${block('js', e.js)}` : ''}`).join('\n')}`).join('\n')}
## Other classes

| Component | Classes |
|---|---|
| Shell | \`mc-shell\`, \`mc-shell__head\`, \`mc-shell__main\`, \`mc-shell__status\`, \`mc-nav\`, \`mc-nav__item\` |
| Page head | \`mc-pagehead\`, \`mc-pagehead__title\`, \`mc-pagehead__sub\`, \`mc-pagehead__actions\` |
| List and panel | \`mc-workspace\`, \`mc-workspace--open\`, \`mc-panel\`, \`mc-panel__body\`, \`mc-panel__foot\` |
| Card | \`mc-card\`, \`mc-card__head\`, \`mc-card__title\`, \`mc-card__body\` |
| App card | \`mc-appcard\`, \`mc-appcard__name\`, \`mc-appcard__text\`, \`mc-appcard--locked\` |
| Table group | \`mc-table__group\`, \`mc-table__toggle\` |
| Trend | \`mc-trend\`, \`mc-trend__line\`, \`mc-trend__limit\` |
| Compact navigation | \`mc-shell--compact\` shows icons only, add a \`title\` to each item |
| Aspect ratio | \`mc-ratio\` with \`--ratio: 4 / 3\` |
| Separator | \`mc-separator\`, \`mc-separator--vertical\` |
| Toast container | \`mc-toasts\` |
| Login | \`mc-login\`, \`mc-login__card\`, \`mc-login__title\` |
| Print | \`mc-printhead\` is visible in print only |
| Text | \`mc-muted\`, \`mc-link\`, \`mc-code\`, \`mc-empty\`, \`mc-visually-hidden\` |
`;
const skill = 'skill/mercy-ui';
mkdirSync(`${skill}/assets`, { recursive: true });
mkdirSync('docs', { recursive: true });
writeFileSync('docs/components.md', reference);
writeFileSync(`${skill}/references/components.md`, reference);
for (const f of ['mercy.css', 'mercy.js', 'mercy-charts.js', 'tokens.json']) copyFileSync(`dist/${f}`, `${skill}/assets/${f}`);
copyFileSync('LICENSE', `${skill}/LICENSE`);
const body = readFileSync(`${skill}/SKILL.md`, 'utf8').replace(/^---[\s\S]*?---\s*/, '');
writeFileSync('dist/instructions.md', body.replaceAll('references/', '').replaceAll('assets/', ''));
writeFileSync('dist/examples.json', JSON.stringify(examples.map((e) => ({ ...e, html: e.html() })), null, 1));
