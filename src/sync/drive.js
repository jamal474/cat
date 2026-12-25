/**
 * Google sign-in and the one file CAT keeps in Google Drive.
 *
 * The file is in the hidden "app data" folder, which belongs to CAT alone. The
 * permission it needs can't see anything else in the person's Drive. The
 * browser talks to Google directly: there is no CAT server in between.
 */

const SCOPE = 'https://www.googleapis.com/auth/drive.appdata'
const FILES = 'https://www.googleapis.com/drive/v3/files'
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3/files'
const FILE_NAME = 'cat-data.json'

// A client ID is public: Google only accepts it from the addresses listed for it
const HOSTED_ID = '9936179889-1upqsp0c6cuol3kqm66pgs6kvovjbkpj.apps.googleusercontent.com'
const HOSTED_ORIGINS = ['https://sabo.sh', 'http://localhost:5173']

/** '' where sync can't work, such as a copy hosted elsewhere without its own ID. */
export const CLIENT_ID =
  import.meta.env?.VITE_GOOGLE_CLIENT_ID ||
  (HOSTED_ORIGINS.includes(globalThis.location?.origin) ? HOSTED_ID : '')

export class DriveError extends Error {
  constructor(kind, message) {
    super(message)
    this.kind = kind // 'signin' (ask again), 'offline' (try later) or 'error'
  }
}

// ── Signing in ─────────────────────────────────────────────────────────────
let script = null

/** Loads Google's sign-in script. Call early: a popup has to open right after a click. */
export function loadGoogle() {
  script ??= new Promise((resolve, reject) => {
    const el = document.createElement('script')
    el.src = 'https://accounts.google.com/gsi/client'
    el.onload = resolve
    el.onerror = () => {
      script = null // so the next click tries again
      el.remove()
      reject(new DriveError('offline', "Google sign-in couldn't be loaded. Check your connection, or an ad blocker."))
    }
    document.head.append(el)
  })
  return script
}

const POPUP_ERRORS = {
  popup_failed_to_open: 'Your browser blocked the Google window. Allow pop-ups for this site and try again.',
  popup_closed: 'The Google window was closed before finishing.',
}

/** Opens Google's window. `again` skips the questions for someone who already agreed. */
export async function signIn({ again = false } = {}) {
  await loadGoogle()
  const { oauth2 } = window.google.accounts
  return new Promise((resolve, reject) => {
    oauth2
      .initTokenClient({
        client_id: CLIENT_ID,
        scope: SCOPE,
        prompt: again ? '' : 'select_account',
        callback: (res) => {
          if (res.error) {
            reject(new DriveError('signin', res.error === 'access_denied' ? "Google Drive wasn't connected, because permission wasn't given." : `Google said: ${res.error_description || res.error}`))
          } else if (!oauth2.hasGrantedAllScopes(res, SCOPE)) {
            reject(new DriveError('signin', 'To sync, tick the box that lets CAT keep its own data in your Google Drive.'))
          } else {
            // Stop a minute early, so a sync never starts with a token about to end
            resolve({ token: res.access_token, expiresAt: Date.now() + (Number(res.expires_in) - 60) * 1000 })
          }
        },
        error_callback: (err) =>
          reject(new DriveError('signin', POPUP_ERRORS[err.type] ?? "Signing in to Google didn't work. Please try again.")),
      })
      .requestAccessToken()
  })
}

// ── The file ───────────────────────────────────────────────────────────────
async function request(token, url, options = {}) {
  let res
  try {
    res = await fetch(url, {
      ...options,
      headers: { ...options.headers, Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(30000),
    })
  } catch {
    throw new DriveError('offline', "Couldn't reach Google Drive.")
  }
  if (res.ok) return res
  if (res.status === 401) throw new DriveError('signin', 'Google needs you to sign in again.')
  const reason = await res.json().then((body) => body.error?.errors?.[0]?.reason, () => '')
  if (res.status === 429 || res.status >= 500 || /rateLimit/i.test(reason)) {
    throw new DriveError('offline', 'Google Drive is busy.')
  }
  if (reason === 'storageQuotaExceeded') throw new DriveError('error', 'Your Google Drive is full.')
  throw new DriveError('error', `Google Drive refused the request (${reason || res.status}).`)
}

/** Every copy of the file. There is normally one, or two if devices connected at the same moment. */
export async function findFiles(token) {
  const query = new URLSearchParams({
    spaces: 'appDataFolder',
    q: `name = '${FILE_NAME}' and trashed = false`,
    orderBy: 'createdTime',
    fields: 'files(id)',
  })
  return (await (await request(token, `${FILES}?${query}`)).json()).files
}

export async function readFile(token, id) {
  const res = await request(token, `${FILES}/${id}?alt=media`)
  try {
    return await res.json()
  } catch {
    return null // the caller refuses to go on with something unreadable
  }
}

export async function writeFile(token, id, data) {
  const body = JSON.stringify(data)
  if (id) {
    await request(token, `${UPLOAD}/${id}?uploadType=media`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body,
    })
    return id
  }
  const form = new FormData()
  form.append('metadata', new Blob([JSON.stringify({ name: FILE_NAME, parents: ['appDataFolder'] })], { type: 'application/json' }))
  form.append('file', new Blob([body], { type: 'application/json' }))
  return (await (await request(token, `${UPLOAD}?uploadType=multipart&fields=id`, { method: 'POST', body: form })).json()).id
}

export async function deleteFile(token, id) {
  await request(token, `${FILES}/${id}`, { method: 'DELETE' })
}
