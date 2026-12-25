import React from 'react'

export default function PrivacyPage() {
  return (
    <article className="prose">
      <h1 className="page-title">Privacy</h1>
      <p className="text-muted">Last updated 25 December 2026</p>

      <h2>In short</h2>
      <p>
        CAT has no accounts and no server that stores your data. Your colleges, scores, essays and notes are
        saved in your own browser. The people who make CAT can&apos;t see them.
      </p>

      <h2>Google Drive sync</h2>
      <p>Sync is off unless you choose Connect Google Drive. If you do:</p>
      <ul>
        <li>Your browser saves one file with your CAT data in a private folder of your own Google Drive. It goes straight from your browser to Google.</li>
        <li>CAT asks only for permission to use that folder. It can&apos;t see, change or delete any other file.</li>
        <li>Google gives your browser a temporary pass, which lasts about an hour. It stays in your browser and isn&apos;t sent to anyone else.</li>
        <li>Your Google data is used only to sync CAT between your devices. It is never sold, shared, used for ads or used to train AI.</li>
      </ul>
      <p>
        To stop, choose Turn off on the Backup page. You can delete the copy in Drive there too. You can also remove
        CAT&apos;s access at any time in your{' '}
        <a href="https://myaccount.google.com/connections" target="_blank" rel="noopener noreferrer">Google Account</a>.
      </p>

      <h2>Services CAT looks things up with</h2>
      <ul>
        <li>Searching for a college sends what you type to OpenAlex and ROR. Picking one in the US sends its name to the US government&apos;s College Scorecard.</li>
        <li>Showing a logo sends the college&apos;s web address to Google&apos;s icon service.</li>
        <li>Showing costs in another currency asks Frankfurter for exchange rates. Nothing about you is sent.</li>
        <li>To suggest your currency, CAT asks sabo.sh which country you&apos;re in. Only the currency is saved, in your browser.</li>
      </ul>
      <p>Like any website, these services can see your internet address.</p>

      <h2>Visit counts</h2>
      <p>sabo.sh uses Cloudflare Web Analytics to count visits. It doesn&apos;t see anything you add to CAT.</p>

      <h2>Deleting your data</h2>
      <p>Use Delete all data on the Backup page, or clear this site&apos;s data in your browser.</p>

      <h2>Questions</h2>
      <p>
        Open an issue at <a href="https://github.com/jamal474/cat/issues" target="_blank" rel="noopener noreferrer">github.com/jamal474/cat</a>.
        The code is public, so you can check all of this yourself.
      </p>
    </article>
  )
}
