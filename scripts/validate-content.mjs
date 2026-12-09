import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const bibleDirectory = resolve(root, 'public/data/webp')
const bibleFiles = (await readdir(bibleDirectory)).filter(file => file.endsWith('.json'))
assert.equal(bibleFiles.length, 66, 'The reader must contain exactly 66 Bible books.')

let chapterCount = 0
let verseCount = 0
for (const file of bibleFiles) {
  const book = JSON.parse(await readFile(resolve(bibleDirectory, file), 'utf8'))
  const chapters = Object.values(book.chapters)
  chapterCount += chapters.length
  verseCount += chapters.reduce((sum, verses) => sum + verses.filter(verse => verse.type === 'verse').length, 0)
}
assert.equal(chapterCount, 1189, 'The Protestant canon must contain 1,189 chapters.')
assert.ok(verseCount > 31_000, 'The Bible dataset appears incomplete.')

const timeline = await readFile(resolve(root, 'app/data/timeline.ts'), 'utf8')
assert.equal((timeline.match(/    "era":/g) || []).length, 27, 'The timeline must contain 27 events.')

console.log(`Validated 66 books, ${chapterCount.toLocaleString()} chapters, ${verseCount.toLocaleString()} verses, and 27 timeline events.`)

for (const version of ['bsb', 'asv']) {
  const directory = resolve(root, 'public/data', version)
  const files = (await readdir(directory)).filter(file => file.endsWith('.json'))
  assert.equal(files.length, 66, `${version}: missing books`)
  let chapters = 0
  let verses = 0
  for (const file of bibleFiles) {
    const book = JSON.parse(await readFile(resolve(directory, file), 'utf8'))
    const baseline = JSON.parse(await readFile(resolve(bibleDirectory, file), 'utf8'))
    assert.equal(book.bookId, baseline.bookId)
    assert.deepEqual(Object.keys(book.chapters), Object.keys(baseline.chapters), `${version}/${file}: missing chapters`)
    for (const items of Object.values(book.chapters)) {
      chapters++
      const numbers = new Set()
      for (const item of items) {
        assert.equal(item.type, 'verse')
        assert.ok(item.text.trim(), `${version}/${file}: empty verse`)
        assert.ok(!numbers.has(item.number), `${version}/${file}: duplicate verse`)
        assert.ok(!/[<>]/.test(item.text), `${version}/${file}: leftover markup`)
        numbers.add(item.number)
        verses++
      }
    }
  }
  assert.equal(chapters, 1189)
  assert.equal(verses, 31086)
  const john = JSON.parse(await readFile(resolve(directory, 'JHN.json'), 'utf8'))
  assert.equal(john.chapters['3'].find(v => v.number === '16').text, version === 'bsb'
    ? 'For God so loved the world that He gave His one and only Son, that everyone who believes in Him shall not perish but have eternal life.'
    : 'For God so loved the world, that he gave his only begotten Son, that whosoever believeth on him should not perish, but have eternal life.')
  console.log(`Validated ${version.toUpperCase()}: 66 books, ${chapters} chapters, ${verses} verses.`)
}
