import { deleteFile, findFiles, readFile, writeFile } from './drive.js'
import { fingerprint, mergeShared, readShared } from './merge.js'

const defaultDrive = { deleteFile, findFiles, readFile, writeFile }

/**
 * Combines this device's data with the file in Drive, and saves the result
 * there if it adds anything. Returns the combined data.
 */
export async function syncOnce(token, mine, drive = defaultDrive) {
  const files = await drive.findFiles(token)
  // Read everything before writing anything: an unreadable file stops here
  const copies = []
  for (const file of files) copies.push(readShared(await drive.readFile(token, file.id)))

  const merged = copies.reduce((all, copy) => mergeShared(all, copy), mine)
  if (copies.length === 0 || fingerprint(merged) !== fingerprint(copies[0])) {
    await drive.writeFile(token, files[0]?.id, merged)
  }
  for (const extra of files.slice(1)) await drive.deleteFile(token, extra.id)
  return merged
}
