# Contributing

Bug reports, ideas and pull requests are all welcome.

## Set up

You need Node.js 22 or newer.

```bash
npm install
npm run dev
```

## Before you open a pull request

```bash
npm run check   # lint, tests and build, the same as CI
```

- Keep each pull request to one change, and say what changed and how you checked it.
- Add tests in `tests/` for changes in `src/utils` or `src/store`.
- For visual changes, include a screenshot, and check a phone-sized window too.

## Where things are

- `src/components/` – the pages and their parts, built with React
- `src/store/` – the data, and saving it to the browser's localStorage
- `src/sync/` – Google Drive sync: signing in, the file, and combining two devices' data
- `src/utils/` – college lookup, dates, calendar files and backups
- `netlify.toml` – how sabo.sh/cat is hosted

People's saved data has to keep working. If you change the shape of a college or scholarship, make sure older data still opens.

## Releases

`main` holds work in progress. Visitors of sabo.sh/cat get the latest release, so nothing on `main` reaches them until a version is tagged:

1. In `package.json`, raise the version, and run `npm install`.
2. In `CHANGELOG.md`, rename "Unreleased" to the version and date, and add its link at the bottom.
3. Commit both to `main`, then push a matching tag: `git tag v1.3.0 && git push origin v1.3.0`.

GitHub Actions then runs the checks, publishes the release and moves the `release` branch to the tag. Netlify builds the site from that branch. Don't commit to `release` directly.

To go back to an earlier version, open an older deploy in Netlify and choose **Publish deploy**.

## Optional settings

The app works without any. See `.env.example` for your own College Scorecard key, or for Google Drive sync on your own address.

## Security

Please report security problems [privately](https://github.com/jamal474/cat/security/advisories/new) rather than in a public issue.
