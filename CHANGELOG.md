# Changelog

What changed in each version of College Application Tracker. Versions follow [Semantic Versioning](https://semver.org) (`major.minor.patch`).

To release, see [CONTRIBUTING.md](CONTRIBUTING.md#releases).

## [v1.4.0] - 2026-12-26

### Added
- A short message with **Undo** after you move a college on the board, and one when sync pauses, a backup is saved, your summary is copied, or a new version is ready while CAT is open
- Tick off steps right on the dashboard
- Small animations where something changes, such as ticking a to-do or moving a college. They're off if your device is set to reduce motion.
- A calendar in CAT's own look for date fields on computers. Phones and Firefox keep their built-in one.

### Changed
- Dropdowns match the rest of the app, in both themes. Long lists, such as currencies, can be searched.

### Fixed
- Undoing a change could be overwritten by sync from another device
- A college card could stay faded after you dropped it in another column

## [v1.3.0] - 2026-12-26

### Added
- Sync between your devices through your own Google Drive
- Privacy and terms pages
- Your currency is suggested from your country, and chosen from a list of all currencies instead of typed

### Changed
- One Settings page for the theme, installing, sync, backups and importing. It replaces the Backup page and the buttons under the menu, so the menu is shorter.

### Fixed
- Saving an edited college or scholarship could undo a change made in another tab

## [v1.2.0] - 2026-12-25

### Added
- To-do list for every college, with progress on each card and next steps on the dashboard
- My profile: enter your test scores once and see which colleges' minimums you meet
- Recommenders page, with a reminder email for letters that are still open
- Essays with prompts, word limits, drafts and earlier versions
- Estimated cost of the whole degree, also in your own currency
- Offers page to compare the colleges that admitted you
- Board view: drag colleges from one status to the next
- Quick way to add a college, and a Copy button for a second program there
- Import from Excel, Google Sheets or a CSV file
- Undo after deleting, and a reminder to download a backup
- Install it as an app, and use it offline
- Light theme
- Print or share a summary
- A logo: a cat in a graduation cap, on the browser tab, in the app and in the README

### Changed
- On phones, the pages that don't fit in the tab bar are under More

### Fixed
- The browser tab showed the icon of another site on the same domain
- Some colleges, such as NYU and the University of Siegen, showed initials although they have an icon

## [v1.1.0] - 2026-12-25

First version anyone can use in the browser, at [sabo.sh/cat](https://sabo.sh/cat).

### Added
- Search for a college in any country and have its city, region, country and website filled in
- Official cost and size figures for US colleges, from the College Scorecard
- College logos
- Compare page: your colleges side by side
- Backup page: download everything as one file, and restore it on any browser
- Add your deadlines to Google Calendar, Apple Calendar or Outlook
- Example data to look around with
- Phone and tablet layout
- Country field

### Changed
- Works for any degree and country, not only a Master's in the US
- Pages load faster, and grey text is easier to read

### Fixed
- `npm install` failed on a fresh copy
- Your own milestones were missing from the dashboard
- Saved data that couldn't be read was overwritten; a copy is now kept
- Two open tabs could undo each other's changes
- No warning was shown when the browser couldn't save

## v1.0.0 - 2026-05-03

First version: colleges, requirements, deadlines, scholarships, notes and a timeline.

[v1.4.0]: https://github.com/jamal474/cat/releases/tag/v1.4.0
[v1.3.0]: https://github.com/jamal474/cat/releases/tag/v1.3.0
[v1.2.0]: https://github.com/jamal474/cat/releases/tag/v1.2.0
[v1.1.0]: https://github.com/jamal474/cat/releases/tag/v1.1.0
