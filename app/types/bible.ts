export interface BibleVerse {
  type: 'verse'
  number: string
  text: string
}

export interface BibleHeading {
  type: 'heading'
  text: string
}

export type BibleChapterItem = BibleVerse | BibleHeading

export interface BibleBookData {
  bookId: string
  book: string
  chapters: Record<string, BibleChapterItem[]>
}
