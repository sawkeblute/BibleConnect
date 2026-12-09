export interface QuizQuestion { question: string; answers: string[]; correct: number; explanation: string; reference: string }
export interface BibleQuiz { id: string; title: string; description: string; difficulty: string; questions: QuizQuestion[] }
