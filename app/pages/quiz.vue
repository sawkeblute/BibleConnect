<script setup lang="ts">
import { bibleQuizzes, type BibleQuiz } from '~/data/learning'

definePageMeta({ title: 'Quizzes' })
const { data, initialize, recordQuiz } = usePersonalData()
const activeQuiz = ref<BibleQuiz | null>(null)
const questionIndex = ref(0)
const selectedAnswer = ref<number | null>(null)
const score = ref(0)
const complete = ref(false)
const currentQuestion = computed(() => activeQuiz.value?.questions[questionIndex.value])
const latestAttempt = computed(() => data.value.quizAttempts[0])
const totalQuestions = bibleQuizzes.reduce((total, quiz) => total + quiz.questions.length, 0)

function startQuiz(quiz: BibleQuiz) { activeQuiz.value = quiz; questionIndex.value = 0; selectedAnswer.value = null; score.value = 0; complete.value = false }
function chooseAnswer(index: number) { if (selectedAnswer.value !== null || !currentQuestion.value) return; selectedAnswer.value = index; if (index === currentQuestion.value.correct) score.value += 1 }
function nextQuestion() {
  if (!activeQuiz.value) return
  if (questionIndex.value < activeQuiz.value.questions.length - 1) { questionIndex.value += 1; selectedAnswer.value = null; return }
  complete.value = true
  recordQuiz({ quizId: activeQuiz.value.id, title: activeQuiz.value.title, score: score.value, total: activeQuiz.value.questions.length })
}
function closeQuiz() { activeQuiz.value = null }
onMounted(initialize)
</script>

<template>
  <div class="quiz-page page-wrap">
    <div class="eyebrow">LEARN · REMEMBER · GROW</div><h1>Let it <em>stay with you.</em></h1><p class="welcome-copy">Explore {{ bibleQuizzes.length }} built-in quizzes and {{ totalQuestions }} questions across the whole Bible. Every answer includes an explanation and reference.</p>
    <section v-if="!activeQuiz" class="quiz-library">
      <article class="quiz-feature surface"><div><span>FEATURED QUIZ</span><h2>Stories of <em>faith.</em></h2><p>From a shepherd boy to a courageous queen, remember people who trusted God.</p><button class="primary-button" type="button" @click="startQuiz(bibleQuizzes[0]!)">Begin the quiz →</button></div><div class="quiz-orb"><b>5</b><small>QUESTIONS</small></div></article>
      <div class="section-title"><div><div class="eyebrow">KEEP EXPLORING</div><h2>More ways to learn</h2></div><span v-if="latestAttempt">Latest: {{ latestAttempt.score }}/{{ latestAttempt.total }}</span></div>
      <div class="quiz-grid"><button v-for="quiz in bibleQuizzes" :key="quiz.id" type="button" class="quiz-card surface" @click="startQuiz(quiz)"><span>✳</span><div><b>{{ quiz.title }}</b><p>{{ quiz.description }}</p><small>{{ quiz.questions.length }} questions · {{ quiz.difficulty }}</small></div><i>↗</i></button></div>
    </section>
    <section v-else class="quiz-player surface" aria-live="polite">
      <header><button type="button" aria-label="Close quiz" @click="closeQuiz">×</button><div><span>{{ complete ? 'QUIZ COMPLETE' : `QUESTION ${questionIndex + 1} OF ${activeQuiz.questions.length}` }}</span><div class="progress"><i :style="{ width: `${complete ? 100 : ((questionIndex + 1) / activeQuiz.questions.length) * 100}%` }"></i></div></div><small>{{ activeQuiz.title }}</small></header>
      <div v-if="!complete && currentQuestion" class="question-panel">
        <h2>{{ currentQuestion.question }}</h2>
        <div class="answer-grid"><button v-for="(answer, index) in currentQuestion.answers" :key="answer" type="button" :class="{ correct: selectedAnswer !== null && index === currentQuestion.correct, incorrect: selectedAnswer === index && index !== currentQuestion.correct }" :disabled="selectedAnswer !== null" @click="chooseAnswer(index)"><span>{{ String.fromCharCode(65 + index) }}</span>{{ answer }}</button></div>
        <div v-if="selectedAnswer !== null" class="explanation"><b>{{ selectedAnswer === currentQuestion.correct ? 'Correct.' : 'Not quite.' }}</b><p>{{ currentQuestion.explanation }}</p><span>{{ currentQuestion.reference }}</span></div>
        <button v-if="selectedAnswer !== null" class="primary-button next" type="button" @click="nextQuestion">{{ questionIndex === activeQuiz.questions.length - 1 ? 'See result' : 'Next question' }} →</button>
      </div>
      <div v-else class="quiz-result"><span>✦</span><h2>{{ score === activeQuiz.questions.length ? 'Excellent work.' : 'You completed the journey.' }}</h2><p>You answered <b>{{ score }} of {{ activeQuiz.questions.length }}</b> questions correctly. Review the references and keep exploring.</p><button class="primary-button" type="button" @click="closeQuiz">Back to quizzes →</button></div>
    </section>
  </div>
</template>

<style scoped>
.quiz-page { width:min(1040px,calc(100% - 72px)); }.quiz-feature{min-height:290px;position:relative;overflow:hidden;display:flex;align-items:center;margin-top:28px;padding:38px;background:linear-gradient(120deg,var(--surface),var(--surface-2))}.quiz-feature>div:first-child{z-index:1;max-width:500px}.quiz-feature span{color:var(--accent);font-size: 11px;font-weight:700;letter-spacing:1.2px}.quiz-feature h2{margin:15px 0 8px;font:500 38px var(--serif)}.quiz-feature p{max-width:430px;color:var(--muted);font-size: 15px}.quiz-feature .primary-button{margin-top:16px}.quiz-orb{position:absolute;right:105px;width:135px;height:135px;display:grid;place-items:center;align-content:center;border-radius:50%;background:radial-gradient(circle at 30% 25%,#ff7a8a,var(--accent) 45%,#601522);color:white;box-shadow:0 25px 70px rgb(239 35 60/.3)}.quiz-orb::after{position:absolute;inset:-34px -58px;border:1px solid color-mix(in srgb,var(--accent) 55%,transparent);border-radius:50%;content:'';transform:rotate(-28deg)}.quiz-orb b{font:500 42px var(--serif)}.quiz-orb small{font-size: 11px;letter-spacing:1.4px}.section-title{display:flex;align-items:end;justify-content:space-between;margin:32px 0 14px}.section-title h2{margin:7px 0 0;font:500 24px var(--serif)}.section-title>span{color:var(--muted);font-size: 12px}.quiz-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.quiz-card{min-height:150px;position:relative;padding:18px;color:var(--text);text-align:left}.quiz-card:hover{border-color:var(--accent);transform:translateY(-2px)}.quiz-card>span{color:var(--accent);font-size:20px}.quiz-card b{display:block;margin-top:13px;font:500 18px/1.3 var(--serif)}.quiz-card p{min-height:30px;color:var(--muted);font-size: 13px}.quiz-card small{color:var(--accent);font-size: 11px}.quiz-card i{position:absolute;right:15px;top:15px;color:var(--muted);font-style:normal}.quiz-player{min-height:590px;margin-top:28px;overflow:hidden}.quiz-player>header{min-height:66px;display:grid;grid-template-columns:40px 1fr auto;align-items:center;gap:15px;padding:0 20px;border-bottom:1px solid var(--line)}.quiz-player>header button{width:32px;height:32px;border:0;border-radius:7px;background:var(--surface-2);color:var(--text);font-size:20px}.quiz-player>header span,.quiz-player>header small{color:var(--muted);font-size: 11px;font-weight:700;letter-spacing:1px}.progress{height:3px;margin-top:7px;background:var(--surface-3)}.progress i{height:100%;display:block;background:var(--accent);transition:.25s}.question-panel{max-width:760px;margin:auto;padding:55px 35px}.question-panel h2{margin-bottom:30px;font:500 31px/1.3 var(--serif);text-align:center}.answer-grid{display:grid;grid-template-columns:1fr 1fr;gap:9px}.answer-grid button{min-height:58px;display:flex;align-items:center;gap:12px;padding:10px 14px;border:1px solid var(--line);border-radius:8px;background:var(--surface-2);color:var(--text);text-align:left}.answer-grid button span{width:28px;height:28px;display:grid;place-items:center;border-radius:50%;background:var(--surface-3);font-size: 13px}.answer-grid button:not(:disabled):hover{border-color:var(--accent)}.answer-grid button.correct{border-color:#64845d;background:color-mix(in srgb,#64845d 15%,var(--surface))}.answer-grid button.incorrect{border-color:var(--accent);background:var(--accent-soft)}.explanation{margin-top:18px;padding:15px;border-left:2px solid var(--accent);background:var(--surface-2)}.explanation b{font-size: 14px}.explanation p{margin:4px 0;color:var(--muted);font-size: 14px}.explanation span{color:var(--accent);font-size: 12px}.next{float:right;margin-top:18px}.quiz-result{min-height:520px;display:grid;place-items:center;align-content:center;padding:30px;text-align:center}.quiz-result>span{color:var(--accent);font-size:42px}.quiz-result h2{margin:14px 0 8px;font:500 34px var(--serif)}.quiz-result p{max-width:470px;color:var(--muted)}.quiz-result .primary-button{margin-top:18px}@media(max-width:750px){.quiz-page{width:calc(100% - 30px)}.quiz-orb{right:30px;opacity:.6;transform:scale(.8)}.quiz-feature>div:first-child{max-width:70%}.quiz-grid{grid-template-columns:1fr}.answer-grid{grid-template-columns:1fr}.question-panel{padding:35px 18px}.question-panel h2{font-size:25px}}@media(max-width:520px){.quiz-feature{padding:25px 20px}.quiz-feature>div:first-child{max-width:none}.quiz-orb{display:none}.quiz-feature h2{font-size:32px}.quiz-player>header{grid-template-columns:36px 1fr}.quiz-player>header small{display:none}}
@media(max-width:1000px){.quiz-grid{grid-template-columns:repeat(2,1fr)}.quiz-orb{right:55px;transform:scale(.9)}}
@media(max-width:750px){.quiz-page{width:calc(100% - 30px)}.quiz-orb{right:30px;opacity:.6;transform:scale(.8)}.quiz-feature>div:first-child{max-width:70%}.quiz-grid{grid-template-columns:1fr}.answer-grid{grid-template-columns:1fr}.question-panel{padding:35px 18px}.question-panel h2{font-size:25px}}
@media(max-width:520px){.quiz-feature{min-height:0;padding:25px 20px}.quiz-feature>div:first-child{max-width:none}.quiz-orb{display:none}.quiz-feature h2{font-size:32px}.quiz-player{min-height:0}.quiz-player>header{grid-template-columns:36px 1fr;padding:10px 13px}.quiz-player>header small{display:none}.question-panel{padding:30px 14px}.question-panel h2{margin-bottom:22px;font-size:23px}.answer-grid button{min-height:54px}.quiz-result{min-height:430px;padding:24px 18px}}
@media(max-width:400px){.quiz-page{width:calc(100% - 24px)}.section-title{align-items:flex-start;flex-direction:column;gap:7px}.quiz-card{min-height:140px;padding:16px}.next{width:100%;float:none}.quiz-result h2{font-size:29px}}
</style>
