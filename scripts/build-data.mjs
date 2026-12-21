// Builds src/data/verses.json from the Sefaria snapshot, and verifies the claim the app rests on:
// three verses, 72 letters each. Fails the build if the count is off.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
const raw = JSON.parse(readFileSync(new URL('../data/sefaria-exodus-14-19-21.raw.json', import.meta.url)))
const version = raw.versions[0]
const clean = (t) => t.replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, ' ').replace(/[\u0591-\u05AF\u05BD\u05C0\u05C3]/g, '').replace(/\s+/g, ' ').trim()
const verses = version.text.map((t, i) => {
  const words = clean(t).split(/[ \u05BE]/).filter((w) => /[א-ת]/.test(w)).map((w) => ({ v: w, c: w.replace(/[^א-ת]/g, '') }))
  const n = words.reduce((s, w) => s + w.c.length, 0)
  if (n !== 72) throw new Error(`פסוק ${19 + i}: ${n} אותיות, ולא 72`)
  return { ref: `שמות יד, ${['יט', 'כ', 'כא'][i]}`, words }
})
const L = verses.map((v) => v.words.flatMap((w) => [...w.c]))
const name61 = L[0][60] + L[1][71 - 60] + L[2][60]
if (name61 !== 'ומב') throw new Error(`שם 61 יצא ${name61}`)
mkdirSync(new URL('../src/data/', import.meta.url), { recursive: true })
writeFileSync(new URL('../src/data/verses.json', import.meta.url), JSON.stringify({ source: 'ספריא', version: version.versionTitle, verses }, null, 1))
console.log('אומת: 3 פסוקים, 72 אותיות בכל אחד, שם 61 = ומב')
for (const i of [0, 60, 71]) console.log(i + 1, [0, 1, 2].map((r) => { let k = r === 1 ? 71 - i : i; for (const w of verses[r].words) { if (k < w.c.length) return w.v; k -= w.c.length } }).join(' | '))

// The 2003 viewpoint: 72 titles from the Kabbalah Centre's own list, and their letters must be our 72 names.
{
  const raw = JSON.parse(readFileSync(new URL('../data/kabbalah-centre-titles.raw.json', import.meta.url)))
  const shown = JSON.parse(readFileSync(new URL('../src/data/berg2003.json', import.meta.url)))
  const F = { ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' }, nz = (t) => [...t].map((c) => F[c] ?? c).join('')
  const vs = JSON.parse(readFileSync(new URL('../src/data/verses.json', import.meta.url))).verses.map((v) => v.words.map((w) => w.c).join(''))
  if (raw.names.length !== 72 || shown.names.length !== 72) throw new Error('2003 titles: need 72')
  raw.names.forEach((n, i) => {
    const ours = nz(vs[0][i] + [...vs[1]].reverse()[i] + vs[2][i])
    if (n.letters && nz(n.letters) !== ours) throw new Error(`2003 titles: name ${n.no} is ${n.letters}, ours is ${ours}`)
    if (shown.names[i].en !== n.title || !shown.names[i].he) throw new Error(`2003 titles: name ${n.no} differs from the raw file`)
  })
  console.log('2003 titles: 72, letters match')
}
