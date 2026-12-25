import React from 'react'
import { Link } from 'react-router-dom'

export default function TermsPage() {
  return (
    <article className="prose">
      <h1 className="page-title">Terms of service</h1>
      <p className="text-muted">Last updated 25 December 2026</p>

      <h2>Using CAT</h2>
      <p>
        CAT (College Application Tracker) is a free tool for keeping track of college applications. You can use it
        without an account. By using it, you agree to these terms.
      </p>

      <h2>Check what matters</h2>
      <p>
        Details that CAT looks up, such as locations, tuition and exchange rates, come from other services and can be
        wrong or out of date. Costs are estimates. Always confirm deadlines, fees and requirements on the
        college&apos;s own website. CAT isn&apos;t connected to any college and doesn&apos;t give admissions, legal or
        financial advice.
      </p>

      <h2>Your data is yours</h2>
      <p>
        What you add belongs to you. It is saved in your browser and, only if you connect it, in your own Google
        Drive. We don&apos;t have a copy and can&apos;t recover it, so please keep a backup. The{' '}
        <Link to="/privacy">privacy page</Link> explains this in detail.
      </p>

      <h2>Google Drive</h2>
      <p>
        Sync is optional, and you can turn it off at any time on the Backup page. Your use of Google Drive is also
        covered by Google&apos;s own terms.
      </p>

      <h2>Fair use</h2>
      <p>Please don&apos;t use CAT to break the law, or try to disrupt it or the services it relies on.</p>

      <h2>No guarantees</h2>
      <p>
        CAT is provided as it is, without warranties of any kind. As far as the law allows, its makers aren&apos;t
        liable for losses from using it, including lost data or missed deadlines. Nothing here limits rights that the
        law gives you.
      </p>

      <h2>The code</h2>
      <p>
        CAT is open source under the{' '}
        <a href="https://github.com/jamal474/cat/blob/main/LICENSE" target="_blank" rel="noopener noreferrer">MIT license</a>,
        which covers copying and changing the code.
      </p>

      <h2>Changes and questions</h2>
      <p>
        These terms may change, and the date at the top shows when they last did. For questions, open an issue at{' '}
        <a href="https://github.com/jamal474/cat/issues" target="_blank" rel="noopener noreferrer">github.com/jamal474/cat</a>.
      </p>
    </article>
  )
}
