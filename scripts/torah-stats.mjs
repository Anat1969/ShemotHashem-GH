// Counts letters in every verse of the Torah (Sefaria, Miqra according to the Masorah) and writes src/data/stats.json.
// Run by hand when the claim needs rechecking: node scripts/torah-stats.mjs
import { writeFileSync } from 'node:fs'
const books = ['Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy']
const flat = []
for (const b of books) {
  const d = await (await fetch(`https://www.sefaria.org/api/v3/texts/${b}?version=hebrew%7CMiqra%20according%20to%20the%20Masorah`)).json()
  d.versions[0].text.forEach((ch, ci) => ch.forEach((v, vi) => flat.push({ b, c: ci + 1, v: vi + 1, n: v.replace(/<[^>]+>|&[a-z]+;/g, '').replace(/[^א-ת]/g, '').length })))
}
const runs = []
flat.forEach((x, i) => { const y = flat[i + 1], z = flat[i + 2]; if (z && x.n === y.n && y.n === z.n && x.b === z.b && x.c === z.c) runs.push({ book: x.b, chapter: x.c, verse: x.v, letters: x.n }) })
const sorted = flat.map((x) => x.n).sort((a, b) => a - b)
const out = { source: 'ספריא, מקרא על פי המסורה', verses: flat.length, with72: flat.filter((x) => x.n === 72).length, median: sorted[Math.floor(sorted.length / 2)], equalTriples: runs }
writeFileSync(new URL('../src/data/stats.json', import.meta.url), JSON.stringify(out, null, 1))
console.log(out)
