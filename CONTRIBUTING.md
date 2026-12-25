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

## Optional settings

The app works without any. See `.env.example` for your own College Scorecard key, or for Google Drive sync on your own address.

## Security

Please report security problems [privately](https://github.com/jamal474/cat/security/advisories/new) rather than in a public issue.
