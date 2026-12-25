/** What a second program at the same university has in common with the first. */
const SHARED = [
  'name', 'city', 'state_', 'country', 'website', 'rorId', 'usFigures', 'ranking',
  'livingUSD', 'otherUSD', 'greRequired', 'englishTests',
]

export function copyCollege(college) {
  const copy = {}
  SHARED.forEach((key) => {
    if (college[key] !== undefined) copy[key] = structuredClone(college[key])
  })
  return copy
}
