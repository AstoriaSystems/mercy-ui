# Changelog

Astoria Systems has been working on this design system since 2021. This changelog starts with its publication as open source.

This project follows [Semantic Versioning](https://semver.org).

## 1.2.0 - 2026-12-25

### Added

- `dateField`: date fields open the calendar of the design system instead of the one of the browser
- Calendar: choose the month from a year view, optional "Today" and "Clear"
- `popover`: option `anchor` to align the panel with another element
- Appearance: accents blue, violet and graphite, square or round corners, scale up to 130 percent, `setAppearance`
- Theme picker with previews
- TypeScript type definitions
- Charts: option `time` for dates and times as labels, Page Up and Page Down for larger steps

### Changed

- Source code rewritten in TypeScript, one module per component
- Browser tests in Chromium and Firefox
- Firefox 126 or later, required for scaling
- Line charts draw thousands of values without losing peaks, narrow columns no longer overlap
- Data tables with more than 100 rows are built when opened

## 1.1.0 - 2026-12-25

### Added

- Charts: line, area, column, bar, share, heatmap, meter and sparkline
- Kanban board, Gantt chart, calendar and date picker
- Sheet, drawer, popover, hover card, command palette, context menu, menu bar, navigation with panel
- Button group, toggles, number field, one-time code, choice cards
- Item list, carousel, resizable areas, scroll area, aspect ratio, separator
- Typography, code block, messages, steps of an automated task
- Compact navigation and support for right-to-left layouts
- Eight chart colours per theme
- Forms: switch, radio, segmented control, date range, unit and copy field, file upload, slider
- Tables: sorting, bulk actions, permission matrix, comparison
- Navigation: menu, breadcrumbs, pagination, steps, tree
- Planning: month calendar and team schedule
- Content: avatar, tags, timeline, comments, accordion, settings list
- Feedback: progress, spinner, skeleton, tooltip, announcement, empty and error pages
- Example pages for dashboard, planning and sign in

### Changed

- Requires Chrome or Edge 117, Firefox 125 or Safari 17

## 1.0.0 - 2026-12-25

Initial release.
