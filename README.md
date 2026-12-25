<img src="public/logo.svg" alt="CAT logo: a cat wearing a graduation cap" width="96">

# CAT: College Application Tracker

Keep all your college applications in one place: deadlines, requirements, scholarships and notes.

**Use it now at [sabo.sh/cat](https://sabo.sh/cat).** It's free, there is nothing to install and no account to create. What you add stays in your own browser.

![The dashboard, showing application progress and upcoming deadlines](docs/screenshot.png)

## What you can do

- **Add a college in seconds.** Start typing its name and pick it from the list. The location, website and logo are filled in for you, for colleges all over the world.
- **Never miss a deadline.** See what's coming up, and add the dates to Google Calendar, Apple Calendar or Outlook with reminders.
- **Track what each college needs.** Test scores, essays, transcripts and recommendation letters.
- **Compare colleges side by side.** Cost, deadlines and requirements in one table.
- **Find funding.** Keep scholarships and their deadlines next to your colleges.
- **Take notes.** Every college and scholarship has its own page for notes and to-do lists.
- **Use it on your phone** as well as your computer.

Not sure where to start? Choose **Look around with example data** on the dashboard.

## Your data

Everything you add is saved in the browser you're using, on that device. We never see it.

That also means it's up to you to keep it safe. If you clear your browsing data, it's gone. Open the **Backup** page now and then and download a copy. You can use the same file to move to another browser or computer.

The app contacts a few other services to look things up:

| When | What is sent | Where |
|---|---|---|
| You type a college name | What you typed | [OpenAlex](https://openalex.org) and [ROR](https://ror.org), free lists of the world's universities |
| You pick a US college | The college's name | [College Scorecard](https://collegescorecard.ed.gov), from the US Department of Education |
| A logo is shown | The college's web address | Google's website icon service |

## Good to know

- **Deadlines, program fees and rankings are not filled in for you.** No free service has reliable ones, so copy them from the college's own website.
- **The cost shown for US colleges is for undergraduates.** Master's and PhD programs often charge something else.
- If the college search isn't working, you can still type everything in yourself.

## Run it on your own computer

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
git clone https://github.com/jamal474/cat.git
cd cat
npm install
npm run dev
```

Then open the address it prints, usually http://localhost:5173.

To put it on your own website, run `npm run build` and upload the `dist` folder to any web host. Set the host to answer unknown addresses with `index.html`. To serve it from a folder such as `example.com/cat`, build with `CAT_BASE_PATH=/cat npm run build`.

## Help make it better

Found a problem or have an idea? [Open an issue](https://github.com/jamal474/cat/issues). To change the code, see [CONTRIBUTING.md](CONTRIBUTING.md). What's new in each version is in the [changelog](CHANGELOG.md).

## License

[MIT](LICENSE): free to use, change and share.
