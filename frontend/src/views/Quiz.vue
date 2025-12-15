<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Quiz Header -->
    <div class="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
      <div class="container mx-auto px-4 py-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-4 rtl:space-x-reverse">
            <button
              @click="confirmExit"
              class="flex items-center text-gray-600 hover:text-gray-900 transition-colors duration-200"
            >
              <svg class="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/>
              </svg>
              الخروج
            </button>
            <div>
              <h1 class="text-xl font-semibold text-gray-900">{{ quizStore.currentQuiz?.title }}</h1>
              <p class="text-sm text-gray-600">السؤال {{ quizStore.currentQuestion + 1 }} من {{ quizStore.totalQuestions }}</p>
            </div>
          </div>
          
          <div class="flex items-center space-x-6 rtl:space-x-reverse">
            <!-- Timer -->
            <div v-if="quizStore.currentQuiz?.time_limit" class="flex items-center space-x-2 rtl:space-x-reverse">
              <svg class="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              <span class="text-lg font-mono" :class="timeClass">
                {{ formatTime(quizStore.timeRemaining) }}
              </span>
            </div>
            
            <!-- Progress -->
            <div class="flex items-center space-x-2 rtl:space-x-reverse">
              <div class="w-32 bg-gray-200 rounded-full h-2">
                <div
                  class="bg-primary-600 h-2 rounded-full transition-all duration-300"
                  :style="{ width: `${quizStore.progress}%` }"
                ></div>
              </div>
              <span class="text-sm text-gray-600">{{ Math.round(quizStore.progress) }}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="quizStore.isLoading" class="container mx-auto px-4 py-12">
      <div class="flex items-center justify-center">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        <span class="mr-3 text-gray-600">جاري تحميل الاختبار...</span>
      </div>
    </div>

    <!-- Quiz Content -->
    <div v-else-if="quizStore.currentQuiz" class="container mx-auto px-4 py-8">
      <div class="max-w-4xl mx-auto">
        <div class="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <!-- Main Content -->
          <div class="lg:col-span-3">
            <div class="card p-8">
              <!-- Question -->
              <div class="mb-8">
                <h2 class="text-2xl font-semibold text-gray-900 mb-6">
                  {{ quizStore.currentQuestionData?.question_text }}
                </h2>
                
                <!-- Question Image (if exists) -->
                <div v-if="quizStore.currentQuestionData?.image_url" class="mb-6">
                  <img
                    :src="quizStore.currentQuestionData.image_url"
                    :alt="quizStore.currentQuestionData.question_text"
                    class="max-w-full h-auto rounded-lg shadow-md"
                  />
                </div>
              </div>

              <!-- Options -->
              <div class="space-y-4">
                <div
                  v-for="(option, index) in quizStore.currentQuestionData?.options"
                  :key="option.id"
                  class="relative"
                >
                  <input
                    :id="`option-${option.id}`"
                    v-model="selectedAnswer"
                    :value="option.id"
                    type="radio"
                    name="answer"
                    class="sr-only"
                    @change="selectAnswer(option.id)"
                  />
                  <label
                    :for="`option-${option.id}`"
                    class="flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:border-primary-300"
                    :class="{
                      'border-primary-500 bg-primary-50': selectedAnswer === option.id,
                      'border-gray-200 bg-white': selectedAnswer !== option.id
                    }"
                  >
                    <div class="flex items-center justify-center w-8 h-8 rounded-full border-2 mr-4"
                         :class="{
                           'border-primary-500 bg-primary-500': selectedAnswer === option.id,
                           'border-gray-300': selectedAnswer !== option.id
                         }">
                      <div v-if="selectedAnswer === option.id" class="w-3 h-3 bg-white rounded-full"></div>
                    </div>
                    <span class="text-lg text-gray-900">{{ option.option_text }}</span>
                  </label>
                </div>
              </div>
            </div>

            <!-- Navigation -->
            <div class="flex items-center justify-between mt-8">
              <button
                @click="previousQuestion"
                :disabled="quizStore.isFirstQuestion"
                class="btn btn-secondary"
                :class="{ 'opacity-50 cursor-not-allowed': quizStore.isFirstQuestion }"
              >
                <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
                </svg>
                السابق
              </button>

              <div class="flex items-center space-x-4 rtl:space-x-reverse">
                <button
                  v-if="!quizStore.isLastQuestion"
                  @click="nextQuestion"
                  class="btn btn-primary"
                >
                  التالي
                  <svg class="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
                  </svg>
                </button>
                
                <button
                  v-else
                  @click="finishQuiz"
                  class="btn btn-success"
                >
                  إنهاء الاختبار
                  <svg class="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <!-- Sidebar -->
          <div class="lg:col-span-1">
            <div class="card p-6 sticky top-24">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">نظرة عامة</h3>
              
              <!-- Question Navigation -->
              <div class="mb-6">
                <h4 class="text-sm font-medium text-gray-700 mb-3">الأسئلة</h4>
                <div class="grid grid-cols-5 gap-2">
                  <button
                    v-for="(question, index) in quizStore.currentQuiz.questions"
                    :key="question.id"
                    @click="goToQuestion(index)"
                    class="w-8 h-8 rounded text-xs font-medium transition-all duration-200"
                    :class="{
                      'bg-primary-600 text-white': index === quizStore.currentQuestion,
                      'bg-primary-100 text-primary-600': quizStore.answers[question.id] && index !== quizStore.currentQuestion,
                      'bg-gray-100 text-gray-600': !quizStore.answers[question.id] && index !== quizStore.currentQuestion
                    }"
                  >
                    {{ index + 1 }}
                  </button>
                </div>
              </div>

              <!-- Progress Stats -->
              <div class="space-y-3">
                <div class="flex justify-between text-sm">
                  <span class="text-gray-600">مُجاب</span>
                  <span class="font-medium">{{ quizStore.answeredQuestions }}/{{ quizStore.totalQuestions }}</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-gray-600">متبقي</span>
                  <span class="font-medium">{{ quizStore.totalQuestions - quizStore.answeredQuestions }}</span>
                </div>
                <div v-if="quizStore.currentQuiz.time_limit" class="flex justify-between text-sm">
                  <span class="text-gray-600">الوقت المتبقي</span>
                  <span class="font-medium">{{ formatTime(quizStore.timeRemaining) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Exit Confirmation Modal -->
    <div v-if="showExitModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">تأكيد الخروج</h3>
        <p class="text-gray-600 mb-6">
          هل أنت متأكد من أنك تريد الخروج من الاختبار؟ سيتم فقدان التقدم الحالي.
        </p>
        <div class="flex space-x-4 rtl:space-x-reverse">
          <button
            @click="showExitModal = false"
            class="btn btn-secondary flex-1"
          >
            إلغاء
          </button>
          <button
            @click="exitQuiz"
            class="btn btn-danger flex-1"
          >
            الخروج
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuizStore } from '@/stores/quiz'

const route = useRoute()
const router = useRouter()
const quizStore = useQuizStore()

const selectedAnswer = ref(null)
const showExitModal = ref(false)

const timeClass = computed(() => {
  if (!quizStore.currentQuiz?.time_limit) return ''
  
  const remainingMinutes = Math.floor(quizStore.timeRemaining / 60)
  if (remainingMinutes < 5) {
    return 'text-red-600 font-bold'
  } else if (remainingMinutes < 10) {
    return 'text-yellow-600'
  }
  return 'text-gray-600'
})

const formatTime = (seconds) => {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`
}

const selectAnswer = (optionId) => {
  if (quizStore.currentQuestionData) {
    quizStore.selectAnswer(quizStore.currentQuestionData.id, optionId)
  }
}

const nextQuestion = () => {
  quizStore.nextQuestion()
  updateSelectedAnswer()
}

const previousQuestion = () => {
  quizStore.previousQuestion()
  updateSelectedAnswer()
}

const goToQuestion = (index) => {
  quizStore.goToQuestion(index)
  updateSelectedAnswer()
}

const updateSelectedAnswer = () => {
  if (quizStore.currentQuestionData) {
    selectedAnswer.value = quizStore.answers[quizStore.currentQuestionData.id] || null
  }
}

const finishQuiz = async () => {
  const result = await quizStore.finishQuiz()
  if (result.success) {
    router.push(`/results/${result.result.id}`)
  }
}

const confirmExit = () => {
  showExitModal.value = true
}

const exitQuiz = () => {
  quizStore.resetQuiz()
  router.push('/quizzes')
}

// Handle browser back button
const handleBeforeUnload = (e) => {
  if (quizStore.isQuizActive) {
    e.preventDefault()
    e.returnValue = ''
  }
}

onMounted(async () => {
  const quizId = route.params.id
  const result = await quizStore.fetchQuiz(quizId)
  
  if (result.success) {
    quizStore.startQuiz(quizId, quizStore.currentQuiz.time_limit)
    updateSelectedAnswer()
  } else {
    router.push('/quizzes')
  }
  
  // Prevent accidental page refresh/close
  window.addEventListener('beforeunload', handleBeforeUnload)
})

onUnmounted(() => {
  window.removeEventListener('beforeunload', handleBeforeUnload)
})
</script>
