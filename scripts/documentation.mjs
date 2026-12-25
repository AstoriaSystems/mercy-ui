// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

const OTHER_CLASSES = `## Other classes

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

/** Component reference in Markdown. */
export function createReference(examples, groups) {
  const sections = Object.entries(groups).map(([id, title]) => {
    const entries = examples.filter((example) => example.group === id).map(createEntry);
    return `## ${title}\n\n${entries.join('\n')}`;
  });
  return [
    '<!-- Generated from src/examples by scripts/build.mjs. Do not edit. -->',
    '# Components\n',
    ...sections,
    OTHER_CLASSES,
  ].join('\n');
}

function createEntry({ name, text, html, js }) {
  const description = text.replace(/<\/?code>/g, '`');
  const blocks = [codeBlock('html', html), ...(js ? [codeBlock('js', js)] : [])];
  return `### ${name}\n\n${description}\n\n${blocks.join('\n')}`;
}

function codeBlock(language, code) {
  return `\`\`\`${language}\n${code}\n\`\`\`\n`;
}

/** Skill as one text without front matter and folders, for assistants without skill support. */
export function createSkillInstructions(skill) {
  return skill
    .replace(/^---[\s\S]*?---\s*/, '')
    .replaceAll('references/', '')
    .replaceAll('assets/', '');
}
