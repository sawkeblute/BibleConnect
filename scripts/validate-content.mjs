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

const learning = await readFile(resolve(root, 'app/data/learning.ts'), 'utf8')
assert.equal((learning.match(/\n    \{ question:/g) || []).length, 50, 'The quiz library must contain 50 questions.')
assert.equal((learning.match(/difficulty: '(Easy|Medium|Hard)'/g) || []).length, 10, 'The quiz library must contain 10 quizzes.')
assert.equal((learning.match(/passage: '/g) || []).length, 15, 'The study library must contain 15 plan days.')

const timeline = await readFile(resolve(root, 'app/data/timeline.ts'), 'utf8')
assert.equal((timeline.match(/    "era":/g) || []).length, 27, 'The timeline must contain 27 events.')

console.log(`Validated 66 books, ${chapterCount.toLocaleString()} chapters, ${verseCount.toLocaleString()} verses, 27 timeline events, and 50 quiz questions.`)
