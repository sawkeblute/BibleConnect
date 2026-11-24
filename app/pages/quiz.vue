<script setup lang="ts">
import type { BibleQuiz } from '~/data/learning'
import { newTestamentBooks, oldTestamentBooks } from '~/data/bibleBooks'

definePageMeta({ title: 'Quizzes' })
const { initialize, recordQuiz } = usePersonalData()
const activeQuiz = ref<BibleQuiz | null>(null)
const questionIndex = ref(0)
const selectedAnswer = ref<number | null>(null)
const score = ref(0)
const complete = ref(false)
const selectedBookId = ref('GEN')
const bookMenuOpen = ref(false)
const aiDifficulty = ref<'Easy' | 'Medium' | 'Hard'>('Medium')
const generating = ref(false)
const generationMessage = ref('')
const generationError = ref(false)
const answerIndexes = ref<(number | null)[]>([])
const currentQuestion = computed(() => activeQuiz.value?.questions[questionIndex.value])
const allBooks = computed(() => [...oldTestamentBooks, ...newTestamentBooks])
const selectedBookName = computed(() => allBooks.value.find(book => book.id === selectedBookId.value)?.name || 'Choose a book')
const scorePercent = computed(() => {
  const total = activeQuiz.value?.questions.length || 0
  return total ? Math.round((score.value / total) * 100) : 0
})
const gradeLetter = computed(() => {
  if (scorePercent.value >= 90) return 'A'
  if (scorePercent.value >= 80) return 'B'
  if (scorePercent.value >= 70) return 'C'
  if (scorePercent.value >= 60) return 'D'
  return 'F'
})

function startQuiz(quiz: BibleQuiz) { activeQuiz.value = quiz; questionIndex.value = 0; selectedAnswer.value = null; score.value = 0; complete.value = false; answerIndexes.value = [] }
function chooseAnswer(index: number) { if (selectedAnswer.value !== null || !currentQuestion.value) return; selectedAnswer.value = index; answerIndexes.value[questionIndex.value] = index; if (index === currentQuestion.value.correct) score.value += 1 }
function selectBook(id: string) { selectedBookId.value = id; bookMenuOpen.value = false }
function getSelectedAnswerText(questionIndex: number) {
  const answerIndex = answerIndexes.value[questionIndex]
  return answerIndex !== null && answerIndex !== undefined
    ? activeQuiz.value?.questions[questionIndex]?.answers[answerIndex] || 'Not answered'
    : 'Not answered'
}
function nextQuestion() {
  if (!activeQuiz.value) return
  if (questionIndex.value < activeQuiz.value.questions.length - 1) { questionIndex.value += 1; selectedAnswer.value = null; return }
  complete.value = true
  recordQuiz({ quizId: activeQuiz.value.id, title: activeQuiz.value.title, score: score.value, total: activeQuiz.value.questions.length })
}
function closeQuiz() { activeQuiz.value = null }
async function generateBookQuiz() {
  generationMessage.value = ''
  generationError.value = false
  generating.value = true
  try {
    const response = await $fetch<{ quiz: BibleQuiz, cached: boolean }>('/api/quiz/generate', {
      method: 'POST',
      body: { bookId: selectedBookId.value, difficulty: aiDifficulty.value }
    })
    startQuiz(response.quiz)
  } catch (error: any) {
    generationError.value = true
    generationMessage.value = error?.data?.statusMessage || error?.statusMessage || 'A new quiz could not be generated. Please try again.'
  } finally {
    generating.value = false
  }
}
onMounted(initialize)
</script>

<template>
  <div class="quiz-page page-wrap">
    <div class="eyebrow">GENERATED · GROUNDED · VERIFIED</div><h1>Learn from <em>God's Word.</em></h1><p class="welcome-copy">Choose a Bible book and difficulty for a fresh five-question quiz grounded in the bundled Scripture text.</p>
    <section v-if="!activeQuiz" class="quiz-library">
      <article class="ai-quiz-builder surface">
        <div class="ai-quiz-copy">
          <span class="ai-badge"><i></i> GEMINI · BOOK QUIZ</span>
          <h2>Choose a book. <em>Discover something new.</em></h2>
          <p>Select any of the 66 Bible books. BibleConnect sends passages only from that book to Gemini, validates the returned references, and builds a fresh five-question learning experience.</p>
          <small>No account is required · No personal study data is shared</small>
        </div>
        <form class="ai-quiz-controls" @submit.prevent="generateBookQuiz">
          <div class="book-picker">
            <span class="book-picker-label">Bible book</span>
            <button class="book-picker-button" type="button" :aria-expanded="bookMenuOpen" aria-haspopup="listbox" @click="bookMenuOpen = !bookMenuOpen">
              <span>{{ selectedBookName }}</span>
              <i aria-hidden="true">{{ bookMenuOpen ? '⌃' : '⌄' }}</i>
            </button>
            <div v-if="bookMenuOpen" class="book-picker-menu" role="listbox" aria-label="Choose a Bible book">
              <div class="book-menu-group">
                <span>Old Testament</span>
                <button v-for="book in oldTestamentBooks" :key="book.id" type="button" role="option" :aria-selected="selectedBookId === book.id" :class="{ selected: selectedBookId === book.id }" @click="selectBook(book.id)">{{ book.name }}</button>
              </div>
              <div class="book-menu-group">
                <span>New Testament</span>
                <button v-for="book in newTestamentBooks" :key="book.id" type="button" role="option" :aria-selected="selectedBookId === book.id" :class="{ selected: selectedBookId === book.id }" @click="selectBook(book.id)">{{ book.name }}</button>
              </div>
            </div>
          </div>
          <label>Difficulty
            <select v-model="aiDifficulty" aria-label="Choose quiz difficulty"><option>Easy</option><option>Medium</option><option>Hard</option></select>
          </label>
          <button class="ai-generate" type="submit" :disabled="generating"><span aria-hidden="true">✦</span>{{ generating ? 'Creating your quiz…' : 'Generate book quiz' }}</button>
          <p v-if="generationMessage" class="generation-message" :class="{ error: generationError }" role="status">{{ generationMessage }}</p>
        </form>
      </article>
    </section>
    <section v-else class="quiz-player surface" aria-live="polite">
      <header><button type="button" aria-label="Close quiz" @click="closeQuiz">×</button><div><span>{{ complete ? 'QUIZ COMPLETE' : `QUESTION ${questionIndex + 1} OF ${activeQuiz.questions.length}` }}</span><div class="progress"><i :style="{ width: `${complete ? 100 : ((questionIndex + 1) / activeQuiz.questions.length) * 100}%` }"></i></div></div><small>{{ activeQuiz.title }}</small></header>
      <div v-if="!complete && currentQuestion" class="question-panel">
        <h2>{{ currentQuestion.question }}</h2>
        <div class="answer-grid"><button v-for="(answer, index) in currentQuestion.answers" :key="answer" type="button" :class="{ correct: selectedAnswer !== null && index === currentQuestion.correct, incorrect: selectedAnswer === index && index !== currentQuestion.correct }" :disabled="selectedAnswer !== null" @click="chooseAnswer(index)"><span>{{ String.fromCharCode(65 + index) }}</span>{{ answer }}</button></div>
        <div v-if="selectedAnswer !== null" class="explanation"><b>{{ selectedAnswer === currentQuestion.correct ? 'Correct.' : 'Not quite.' }}</b><p>{{ currentQuestion.explanation }}</p><span>{{ currentQuestion.reference }}</span></div>
        <button v-if="selectedAnswer !== null" class="primary-button next" type="button" @click="nextQuestion">{{ questionIndex === activeQuiz.questions.length - 1 ? 'See result' : 'Next question' }} →</button>
      </div>
      <div v-else class="quiz-result">
        <div class="grade-summary">
          <div class="grade-ring" :class="{ excellent: scorePercent >= 80, passing: scorePercent >= 60 && scorePercent < 80 }">
            <b>{{ gradeLetter }}</b>
            <span>{{ scorePercent }}%</span>
          </div>
          <div class="grade-copy">
            <span class="grade-eyebrow">YOUR RESULT</span>
            <h2>{{ score === activeQuiz.questions.length ? 'Excellent work.' : scorePercent >= 60 ? 'Good effort.' : 'Keep learning.' }}</h2>
            <p>You answered <b>{{ score }} of {{ activeQuiz.questions.length }}</b> questions correctly.</p>
          </div>
        </div>
        <div class="answer-review">
          <h3>Answer review</h3>
          <article v-for="(question, index) in activeQuiz.questions" :key="question.question" class="review-item" :class="{ correct: answerIndexes[index] === question.correct, incorrect: answerIndexes[index] !== question.correct }">
            <div class="review-mark" aria-hidden="true">{{ answerIndexes[index] === question.correct ? '✓' : '×' }}</div>
            <div class="review-copy">
              <b>{{ index + 1 }}. {{ question.question }}</b>
              <p v-if="answerIndexes[index] !== question.correct"><span>Your answer:</span> {{ getSelectedAnswerText(index) }}</p>
              <p><span>Correct answer:</span> {{ question.answers[question.correct] }}</p>
              <small>{{ question.reference }}</small>
            </div>
            <strong>{{ answerIndexes[index] === question.correct ? '1 mark' : '0 marks' }}</strong>
          </article>
        </div>
        <button class="primary-button" type="button" @click="closeQuiz">Back to quizzes →</button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.quiz-page { width:min(1040px,calc(100% - 72px)); }.quiz-feature{min-height:290px;position:relative;overflow:hidden;display:flex;align-items:center;margin-top:28px;padding:38px;background:linear-gradient(120deg,var(--surface),var(--surface-2))}.quiz-feature>div:first-child{z-index:1;max-width:500px}.quiz-feature span{color:var(--accent);font-size: 11px;font-weight:700;letter-spacing:1.2px}.quiz-feature h2{margin:15px 0 8px;font:500 38px var(--serif)}.quiz-feature p{max-width:430px;color:var(--muted);font-size: 15px}.quiz-feature .primary-button{margin-top:16px}.quiz-orb{position:absolute;right:105px;width:135px;height:135px;display:grid;place-items:center;align-content:center;border-radius:50%;background:radial-gradient(circle at 30% 25%,#ff7a8a,var(--accent) 45%,#601522);color:white;box-shadow:0 25px 70px rgb(239 35 60/.3)}.quiz-orb::after{position:absolute;inset:-34px -58px;border:1px solid color-mix(in srgb,var(--accent) 55%,transparent);border-radius:50%;content:'';transform:rotate(-28deg)}.quiz-orb b{font:500 42px var(--serif)}.quiz-orb small{font-size: 11px;letter-spacing:1.4px}.section-title{display:flex;align-items:end;justify-content:space-between;margin:32px 0 14px}.section-title h2{margin:7px 0 0;font:500 24px var(--serif)}.section-title>span{color:var(--muted);font-size: 12px}.quiz-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.quiz-card{min-height:150px;position:relative;padding:18px;color:var(--text);text-align:left}.quiz-card:hover{border-color:var(--accent);transform:translateY(-2px)}.quiz-card>span{color:var(--accent);font-size:20px}.quiz-card b{display:block;margin-top:13px;font:500 18px/1.3 var(--serif)}.quiz-card p{min-height:30px;color:var(--muted);font-size: 13px}.quiz-card small{color:var(--accent);font-size: 11px}.quiz-card i{position:absolute;right:15px;top:15px;color:var(--muted);font-style:normal}.quiz-player{min-height:590px;margin-top:28px;overflow:hidden}.quiz-player>header{min-height:66px;display:grid;grid-template-columns:40px 1fr auto;align-items:center;gap:15px;padding:0 20px;border-bottom:1px solid var(--line)}.quiz-player>header button{width:32px;height:32px;border:0;border-radius:7px;background:var(--surface-2);color:var(--text);font-size:20px}.quiz-player>header span,.quiz-player>header small{color:var(--muted);font-size: 11px;font-weight:700;letter-spacing:1px}.progress{height:3px;margin-top:7px;background:var(--surface-3)}.progress i{height:100%;display:block;background:var(--accent);transition:.25s}.question-panel{max-width:760px;margin:auto;padding:55px 35px}.question-panel h2{margin-bottom:30px;font:500 31px/1.3 var(--serif);text-align:center}.answer-grid{display:grid;grid-template-columns:1fr 1fr;gap:9px}.answer-grid button{min-height:58px;display:flex;align-items:center;gap:12px;padding:10px 14px;border:1px solid var(--line);border-radius:8px;background:var(--surface-2);color:var(--text);text-align:left}.answer-grid button span{width:28px;height:28px;display:grid;place-items:center;border-radius:50%;background:var(--surface-3);font-size: 13px}.answer-grid button:not(:disabled):hover{border-color:var(--accent)}.answer-grid button.correct{border-color:#64845d;background:color-mix(in srgb,#64845d 15%,var(--surface))}.answer-grid button.incorrect{border-color:var(--accent);background:var(--accent-soft)}.explanation{margin-top:18px;padding:15px;border-left:2px solid var(--accent);background:var(--surface-2)}.explanation b{font-size: 14px}.explanation p{margin:4px 0;color:var(--muted);font-size: 14px}.explanation span{color:var(--accent);font-size: 12px}.next{float:right;margin-top:18px}.quiz-result{min-height:520px;display:grid;place-items:center;align-content:center;padding:30px;text-align:center}.quiz-result>span{color:var(--accent);font-size:42px}.quiz-result h2{margin:14px 0 8px;font:500 34px var(--serif)}.quiz-result p{max-width:470px;color:var(--muted)}.quiz-result .primary-button{margin-top:18px}@media(max-width:750px){.quiz-page{width:calc(100% - 30px)}.quiz-orb{right:30px;opacity:.6;transform:scale(.8)}.quiz-feature>div:first-child{max-width:70%}.quiz-grid{grid-template-columns:1fr}.answer-grid{grid-template-columns:1fr}.question-panel{padding:35px 18px}.question-panel h2{font-size:25px}}@media(max-width:520px){.quiz-feature{padding:25px 20px}.quiz-feature>div:first-child{max-width:none}.quiz-orb{display:none}.quiz-feature h2{font-size:32px}.quiz-player>header{grid-template-columns:36px 1fr}.quiz-player>header small{display:none}}
.ai-quiz-builder{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(280px,.75fr);gap:38px;margin-top:14px;padding:30px;background:radial-gradient(circle at 88% 10%,color-mix(in srgb,var(--accent) 14%,transparent),transparent 35%),var(--surface)}.ai-quiz-copy{align-self:center}.ai-badge{display:flex;align-items:center;gap:8px;color:var(--accent);font-size:12px;font-weight:700;letter-spacing:1.1px}.ai-badge i{width:7px;height:7px;border-radius:50%;background:var(--accent);box-shadow:0 0 0 5px var(--accent-soft)}.ai-quiz-copy h2{margin:13px 0 9px;font:500 29px/1.2 var(--serif)}.ai-quiz-copy p{max-width:590px;margin-bottom:11px;color:var(--muted);font-size:15px;line-height:1.65}.ai-quiz-copy small{color:var(--muted);font-size:12px}.ai-quiz-controls{display:grid;align-content:center;gap:12px;padding:18px;border:1px solid var(--line);border-radius:10px;background:color-mix(in srgb,var(--surface-2) 88%,transparent)}.ai-quiz-controls label{display:grid;gap:6px;color:var(--text);font-size:14px;font-weight:700}.ai-quiz-controls select{width:100%;height:44px;padding:0 34px 0 12px;border:1px solid var(--line);border-radius:7px;outline:0;background:var(--surface);color:var(--text)}.ai-quiz-controls select:focus{border-color:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 12%,transparent)}.ai-generate{min-height:48px;display:flex;align-items:center;justify-content:center;gap:9px;margin-top:3px;border:1px solid var(--accent);border-radius:8px;background:var(--accent);color:#fff;font-weight:700;box-shadow:0 12px 28px color-mix(in srgb,var(--accent) 24%,transparent)}.ai-generate:disabled{cursor:wait;opacity:.65}.generation-message{margin:2px 0 0;padding:9px 10px;border-radius:7px;background:color-mix(in srgb,#2e9e62 12%,transparent);color:#2e9e62;font-size:13px;line-height:1.45}.generation-message.error{background:var(--accent-soft);color:var(--accent-bright)}
@media(max-width:1000px){.quiz-grid{grid-template-columns:repeat(2,1fr)}.quiz-orb{right:55px;transform:scale(.9)}}
@media(max-width:750px){.quiz-page{width:calc(100% - 30px)}.quiz-orb{right:30px;opacity:.6;transform:scale(.8)}.quiz-feature>div:first-child{max-width:70%}.ai-quiz-builder{grid-template-columns:1fr;gap:20px;padding:24px}.quiz-grid{grid-template-columns:1fr}.answer-grid{grid-template-columns:1fr}.question-panel{padding:35px 18px}.question-panel h2{font-size:25px}}
@media(max-width:520px){.quiz-feature{min-height:0;padding:25px 20px}.quiz-feature>div:first-child{max-width:none}.quiz-orb{display:none}.quiz-feature h2{font-size:32px}.ai-quiz-builder{padding:20px 16px}.ai-quiz-copy h2{font-size:25px}.ai-quiz-copy p{font-size:14px}.ai-quiz-controls{padding:14px}.quiz-player{min-height:0}.quiz-player>header{grid-template-columns:36px 1fr;padding:10px 13px}.quiz-player>header small{display:none}.question-panel{padding:30px 14px}.question-panel h2{margin-bottom:22px;font-size:23px}.answer-grid button{min-height:54px}.quiz-result{min-height:430px;padding:24px 18px}}
@media(max-width:400px){.quiz-page{width:calc(100% - 24px)}.section-title{align-items:flex-start;flex-direction:column;gap:7px}.quiz-card{min-height:140px;padding:16px}.next{width:100%;float:none}.quiz-result h2{font-size:29px}}
.book-picker{position:relative;display:grid;gap:6px}.book-picker-label{color:var(--text);font-size:14px;font-weight:700}.book-picker-button{width:100%;height:44px;display:flex;align-items:center;justify-content:space-between;padding:0 12px;border:1px solid var(--line);border-radius:7px;background:var(--surface);color:var(--text);text-align:left}.book-picker-button:focus{border-color:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 12%,transparent);outline:0}.book-picker-button i{font-style:normal;color:var(--muted)}.book-picker-menu{position:absolute;z-index:30;right:0;bottom:51px;width:min(280px,100%);max-height:260px;overflow-y:auto;padding:8px;border:1px solid var(--line);border-radius:9px;background:var(--surface);box-shadow:0 18px 45px rgb(0 0 0/.35)}.book-menu-group{display:grid}.book-menu-group+.book-menu-group{margin-top:7px;padding-top:7px;border-top:1px solid var(--line)}.book-menu-group>span{padding:5px 8px;color:var(--muted);font-size:11px;font-weight:700;text-transform:uppercase}.book-menu-group button{min-height:36px;padding:7px 9px;border:0;border-radius:6px;background:transparent;color:var(--text);text-align:left}.book-menu-group button:hover,.book-menu-group button.selected{background:var(--accent-soft);color:var(--accent-bright)}.quiz-result{display:block;min-height:520px;padding:28px;overflow:hidden;text-align:left}.grade-summary{display:flex;align-items:center;justify-content:center;gap:22px;padding:8px 0 24px}.grade-ring{width:112px;height:112px;display:grid;place-items:center;align-content:center;border:7px solid var(--accent);border-radius:50%;background:var(--accent-soft);color:var(--accent);flex:none}.grade-ring.excellent{border-color:#64845d;background:color-mix(in srgb,#64845d 13%,var(--surface));color:#64845d}.grade-ring.passing{border-color:#c69238;background:color-mix(in srgb,#c69238 13%,var(--surface));color:#c69238}.grade-ring b{font:500 38px/1 var(--serif)}.grade-ring span{margin-top:5px;font-size:12px;font-weight:700}.grade-copy{text-align:left}.grade-eyebrow{color:var(--accent);font-size:11px;font-weight:700;letter-spacing:1.2px}.grade-copy h2{margin:5px 0 4px;font:500 31px var(--serif)}.grade-copy p{margin:0;color:var(--muted)}.answer-review{display:grid;gap:8px;max-width:820px;margin:0 auto}.answer-review h3{margin:0 0 3px;font:500 20px var(--serif)}.review-item{display:grid;grid-template-columns:38px minmax(0,1fr) auto;align-items:start;gap:10px;padding:12px;border:1px solid var(--line);border-radius:9px;background:var(--surface-2)}.review-item.correct{border-left:4px solid #64845d}.review-item.incorrect{border-left:4px solid var(--accent)}.review-mark{width:32px;height:32px;display:grid;place-items:center;border-radius:50%;font-weight:800}.review-item.correct .review-mark{background:color-mix(in srgb,#64845d 18%,var(--surface));color:#64845d}.review-item.incorrect .review-mark{background:var(--accent-soft);color:var(--accent-bright)}.review-copy b{display:block;margin-bottom:5px;font-size:14px}.review-copy p{margin:3px 0;color:var(--muted);font-size:13px}.review-copy p span{font-weight:700}.review-copy small{color:var(--accent);font-size:12px}.review-item>strong{padding:4px 7px;border-radius:999px;background:var(--surface);color:var(--muted);font-size:11px}.quiz-result>.primary-button{display:flex;margin:20px auto 0}
@media(max-width:520px){.book-picker-menu{right:-1px;bottom:51px;width:100%;max-height:min(230px,45vh)}.quiz-result{padding:20px 14px}.grade-summary{gap:14px}.grade-ring{width:92px;height:92px}.grade-ring b{font-size:32px}.grade-copy h2{font-size:25px}.review-item{grid-template-columns:34px minmax(0,1fr)}.review-item>strong{grid-column:2}.answer-review{gap:7px}}
</style>
