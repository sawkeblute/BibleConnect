import { readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const here = dirname(fileURLToPath(import.meta.url))
const appRoot = resolve(here, '..')
const source = await readFile(resolve(appRoot, '..', 'app.js'), 'utf8')
const start = source.indexOf('const timelineEras=')
const end = source.indexOf("\nlet timelineEra='all';", start)
if (start < 0 || end < 0) throw new Error('Could not locate the timeline data in the legacy application.')

const literalSource = source.slice(start, end)
const json = vm.runInNewContext(`${literalSource}\nJSON.stringify({ timelineEras, timelineEvents, timelineStories })`, Object.create(null), { timeout: 1000 })
const data = JSON.parse(json)

if (!Array.isArray(data.timelineEras) || !Array.isArray(data.timelineEvents)) throw new Error('Timeline eras or events were invalid.')
for (const event of data.timelineEvents) {
  const story = data.timelineStories[event.title]
  if (!Array.isArray(story) || story.length < 2 || story.some(paragraph => paragraph.length < 80)) {
    throw new Error(`Timeline event needs a complete story: ${event.title}`)
  }
}

const output = `// Generated from the complete legacy timeline by scripts/extract-timeline-data.mjs.\n` +
  `export interface TimelineEra { id: string; name: string; period: string; scope: string; summary: string }\n` +
  `export interface TimelineEvent { era: string; date: string; title: string; summary: string; ref: string; book: string; chapter: number; detail: string; kind: string }\n\n` +
  `export const timelineEras: TimelineEra[] = ${JSON.stringify(data.timelineEras, null, 2)}\n\n` +
  `export const timelineEvents: TimelineEvent[] = ${JSON.stringify(data.timelineEvents, null, 2)}\n\n` +
  `export const timelineStories: Record<string, string[]> = ${JSON.stringify(data.timelineStories, null, 2)}\n`

await writeFile(resolve(appRoot, 'app', 'data', 'timeline.ts'), output, 'utf8')
console.log(`Extracted ${data.timelineEvents.length} complete stories across ${data.timelineEras.length} eras.`)
