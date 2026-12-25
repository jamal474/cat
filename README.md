<img src="public/logo.svg" alt="CAT logo: a cat wearing a graduation cap" width="96">

# CAT: College Application Tracker

Keep all your college applications in one place: deadlines, requirements, scholarships and notes.

**Use it now at [sabo.sh/cat](https://sabo.sh/cat).** It's free, there is nothing to install and no account to create. What you add stays in your own browser.

![The dashboard, showing application progress and upcoming deadlines](docs/screenshot.png)

## What you can do

- **Add a college in seconds.** Start typing its name and pick it from the list. The location, website and logo are filled in for you, for colleges all over the world.
- **Never miss a deadline.** See what's coming up, and add the dates to Google Calendar, Apple Calendar or Outlook with reminders.
- **Know what to do next.** Every college has a to-do list, and the dashboard shows the most urgent steps.
- **See where you stand.** Enter your GRE and English scores once, and each college shows whether you meet its minimums.
- **Keep track of recommendation letters.** Who is writing for which college, what is still open, and a ready-made reminder email.
- **Write your essays.** Prompts, word limits, drafts and earlier versions, all with the college they belong to.
- **Know the real cost.** Tuition and living costs for the whole degree, minus your scholarships, in US dollars and your own currency.
- **Compare colleges and offers side by side.** Or drag them across a board from Wishlist to Admitted.
- **Find funding.** Keep scholarships and their deadlines next to your colleges.
- **Take notes.** Every college and scholarship has its own page for notes and to-do lists.
- **Bring what you already have.** Paste your list from Excel or Google Sheets.
- **Share a summary** with parents or a counsellor, printed, as a PDF or as text.
- **Keep your phone and computer in step.** Connect your own Google Drive on the **Backup** page, if you want to, and your colleges show up on every device.
- **Use it anywhere.** On your phone or computer, in a light or dark theme, and without internet once you've opened it. To put it on your phone's home screen, use **Install app** on the More page, or Share and then Add to Home Screen on an iPhone.

Not sure where to start? Choose **Look around with example data** on the dashboard.

## Your data

Everything you add is saved in the browser you're using, on that device. If you turn on sync, a copy is also kept in your own Google Drive. We never see either one.

That also means it's up to you to keep it safe. If you clear your browsing data, it's gone. The app reminds you now and then to download a copy from the **Backup** page. You can use the same file to move to another browser or computer.

**About sync:** it's off until you connect it. CAT can only see the one file it keeps in your Drive, never your other files. If two devices change the same college, the later change wins. Google asks you to confirm again about once an hour, with one click on **Resume sync**. Until then, your changes are safe on your device.

The app contacts a few other services to look things up:

| When | What is sent | Where |
|---|---|---|
| You type a college name | What you typed | [OpenAlex](https://openalex.org) and [ROR](https://ror.org), free lists of the world's universities |
| You pick a US college | The college's name | [College Scorecard](https://collegescorecard.ed.gov), from the US Department of Education |
| A logo is shown | The college's web address | Google's website icon service |
| You connect Google Drive | Your CAT data, to your own Drive | Google Drive |
| You set another currency, or have an award in one | Nothing about you, only a request for today's rates | [Frankfurter](https://frankfurter.dev), daily rates published by central banks |

To suggest your currency, the app asks sabo.sh itself which country you're in. Your location isn't saved or sent anywhere else.

The copy at sabo.sh also counts visits with Cloudflare Web Analytics. It never sees what you add. A copy you host yourself doesn't have it.

The details are on the [privacy page](https://sabo.sh/cat/privacy).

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

To put it on your own website, run `npm run build` and upload the `dist` folder to any web host. Set the host to answer unknown addresses with `index.html`. To serve it from a folder such as `example.com/cat`, build with `CAT_BASE_PATH=/cat npm run build`. Google Drive sync needs your own free client ID there, as explained in [.env.example](.env.example).

## Help make it better

Found a problem or have an idea? [Open an issue](https://github.com/jamal474/cat/issues). To change the code, see [CONTRIBUTING.md](CONTRIBUTING.md). What's new in each version is in the [changelog](CHANGELOG.md).

## License

[MIT](LICENSE): free to use, change and share.
