export interface QuizQuestion { question: string; answers: string[]; correct: number; explanation: string; reference: string }
export interface BibleQuiz { id: string; title: string; description: string; difficulty: string; questions: QuizQuestion[] }
export interface PlanDay { id: string; title: string; description: string; bookId: string; book: string; chapter: number; passage: string }
export interface StudyPlan { id: string; title: string; description: string; theme: string; days: PlanDay[] }

export const studyPlans: StudyPlan[] = [
  { id: 'quiet-psalms', title: 'Five quiet mornings', description: 'Begin five days with prayer, trust, and praise in the Psalms.', theme: 'PEACE & PRAYER', days: [
    { id: 'day-1', title: 'The Shepherd', description: 'Rest in God’s guidance and care.', bookId: 'PSA', book: 'Psalms', chapter: 23, passage: 'Psalm 23' },
    { id: 'day-2', title: 'A safe place', description: 'Bring fear into the presence of God.', bookId: 'PSA', book: 'Psalms', chapter: 46, passage: 'Psalm 46' },
    { id: 'day-3', title: 'Known completely', description: 'Reflect on being fully known.', bookId: 'PSA', book: 'Psalms', chapter: 139, passage: 'Psalm 139' },
    { id: 'day-4', title: 'Lift your eyes', description: 'Remember where help comes from.', bookId: 'PSA', book: 'Psalms', chapter: 121, passage: 'Psalm 121' },
    { id: 'day-5', title: 'Let everything praise', description: 'End the plan with praise.', bookId: 'PSA', book: 'Psalms', chapter: 150, passage: 'Psalm 150' },
  ]},
  { id: 'meet-jesus', title: 'Meet Jesus in John', description: 'Follow five encounters that reveal Jesus’ identity and compassion.', theme: 'LIFE OF JESUS', days: [
    { id: 'day-1', title: 'The Word becomes flesh', description: 'Begin with John’s opening portrait.', bookId: 'JHN', book: 'John', chapter: 1, passage: 'John 1' },
    { id: 'day-2', title: 'A conversation at night', description: 'Listen to Jesus and Nicodemus.', bookId: 'JHN', book: 'John', chapter: 3, passage: 'John 3' },
    { id: 'day-3', title: 'Living water', description: 'Meet the Samaritan woman at the well.', bookId: 'JHN', book: 'John', chapter: 4, passage: 'John 4' },
    { id: 'day-4', title: 'Bread of life', description: 'Consider what truly sustains life.', bookId: 'JHN', book: 'John', chapter: 6, passage: 'John 6' },
    { id: 'day-5', title: 'Resurrection and life', description: 'Walk with Jesus to Lazarus’ tomb.', bookId: 'JHN', book: 'John', chapter: 11, passage: 'John 11' },
  ]},
  { id: 'courage', title: 'Courage for the next step', description: 'Five passages for seasons that require trust and perseverance.', theme: 'COURAGE & TRUST', days: [
    { id: 'day-1', title: 'Be strong and courageous', description: 'Receive Joshua’s commission.', bookId: 'JOS', book: 'Joshua', chapter: 1, passage: 'Joshua 1' },
    { id: 'day-2', title: 'Trust with all your heart', description: 'Release the need to understand everything.', bookId: 'PRO', book: 'Proverbs', chapter: 3, passage: 'Proverbs 3' },
    { id: 'day-3', title: 'Do not fear', description: 'Hear God’s promise through Isaiah.', bookId: 'ISA', book: 'Isaiah', chapter: 41, passage: 'Isaiah 41' },
    { id: 'day-4', title: 'Peace in anxiety', description: 'Practice prayer with thanksgiving.', bookId: 'PHP', book: 'Philippians', chapter: 4, passage: 'Philippians 4' },
    { id: 'day-5', title: 'Run with endurance', description: 'Keep looking to Jesus.', bookId: 'HEB', book: 'Hebrews', chapter: 12, passage: 'Hebrews 12' },
  ]},
]
