<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Loading State -->
    <div v-if="quizStore.isLoading" class="container mx-auto px-4 py-12">
      <div class="flex items-center justify-center">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        <span class="mr-3 text-gray-600">جاري تحميل النتائج...</span>
      </div>
    </div>

    <!-- Results Content -->
    <div v-else-if="result" class="container mx-auto px-4 py-8">
      <!-- Header -->
      <div class="text-center mb-8">
        <div class="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4"
             :class="scoreClass.bg">
          <svg class="w-8 h-8" :class="scoreClass.text" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
          </svg>
        </div>
        <h1 class="text-3xl font-bold text-gray-900 mb-2">تم إكمال الاختبار!</h1>
        <p class="text-gray-600">{{ result.quiz.title }}</p>
      </div>

      <div class="max-w-6xl mx-auto">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <!-- Main Results -->
          <div class="lg:col-span-2 space-y-6">
            <!-- Score Card -->
            <div class="card p-8">
              <div class="text-center mb-8">
                <div class="text-6xl font-bold mb-2" :class="scoreClass.text">
                  {{ result.score }}%
                </div>
                <p class="text-xl text-gray-600 mb-4">{{ scoreMessage }}</p>
                <div class="w-full bg-gray-200 rounded-full h-3">
                  <div
                    class="h-3 rounded-full transition-all duration-1000"
                    :class="scoreClass.bg"
                    :style="{ width: `${result.score}%` }"
                  ></div>
                </div>
              </div>

              <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div class="text-center">
                  <div class="text-2xl font-bold text-success-600">{{ result.correct_answers }}</div>
                  <div class="text-sm text-gray-600">إجابات صحيحة</div>
                </div>
                <div class="text-center">
                  <div class="text-2xl font-bold text-danger-600">{{ result.incorrect_answers }}</div>
                  <div class="text-sm text-gray-600">إجابات خاطئة</div>
                </div>
                <div class="text-center">
                  <div class="text-2xl font-bold text-primary-600">{{ result.total_questions }}</div>
                  <div class="text-sm text-gray-600">إجمالي الأسئلة</div>
                </div>
                <div class="text-center">
                  <div class="text-2xl font-bold text-purple-600">{{ formatTime(result.time_spent) }}</div>
                  <div class="text-sm text-gray-600">الوقت المستغرق</div>
                </div>
              </div>
            </div>

            <!-- Detailed Analysis -->
            <div class="card p-6">
              <h3 class="text-xl font-semibold text-gray-900 mb-6">تحليل مفصل</h3>
              
              <div class="space-y-4">
                <div v-for="(question, index) in result.quiz.questions" :key="question.id" class="border-b border-gray-200 pb-4 last:border-b-0">
                  <div class="flex items-start space-x-4 rtl:space-x-reverse">
                    <div class="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium"
                         :class="{
                           'bg-success-100 text-success-600': result.user_answers[question.id] === question.correct_option_id,
                           'bg-danger-100 text-danger-600': result.user_answers[question.id] !== question.correct_option_id
                         }">
                      {{ index + 1 }}
                    </div>
                    <div class="flex-1">
                      <p class="text-gray-900 mb-2">{{ question.question_text }}</p>
                      <div class="space-y-1">
                        <div v-for="option in question.options" :key="option.id" class="flex items-center text-sm">
                          <div class="w-4 h-4 rounded-full mr-2 flex items-center justify-center"
                               :class="{
                                 'bg-success-500': option.is_correct,
                                 'bg-danger-500': result.user_answers[question.id] === option.id && !option.is_correct,
                                 'bg-gray-300': !option.is_correct && result.user_answers[question.id] !== option.id
                               }">
                            <div v-if="option.is_correct || result.user_answers[question.id] === option.id" class="w-2 h-2 bg-white rounded-full"></div>
                          </div>
                          <span :class="{
                            'text-success-600 font-medium': option.is_correct,
                            'text-danger-600 font-medium': result.user_answers[question.id] === option.id && !option.is_correct,
                            'text-gray-600': !option.is_correct && result.user_answers[question.id] !== option.id
                          }">
                            {{ option.option_text }}
                            <span v-if="option.is_correct" class="text-xs">(الإجابة الصحيحة)</span>
                            <span v-if="result.user_answers[question.id] === option.id && !option.is_correct" class="text-xs">(إجابتك)</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Sidebar -->
          <div class="space-y-6">
            <!-- Performance Chart -->
            <div class="card p-6">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">أداء الاختبار</h3>
              <div class="h-64">
                <Doughnut
                  :data="chartData"
                  :options="chartOptions"
                />
              </div>
            </div>

            <!-- Actions -->
            <div class="card p-6">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">الإجراءات</h3>
              <div class="space-y-3">
                <button
                  @click="retakeQuiz"
                  class="w-full btn btn-primary"
                >
                  إعادة الاختبار
                </button>
                <button
                  @click="shareResults"
                  class="w-full btn btn-secondary"
                >
                  مشاركة النتائج
                </button>
                <router-link
                  to="/quizzes"
                  class="w-full btn btn-secondary block text-center"
                >
                  اختبارات أخرى
                </router-link>
                <router-link
                  to="/dashboard"
                  class="w-full btn btn-secondary block text-center"
                >
                  لوحة التحكم
                </router-link>
              </div>
            </div>

            <!-- Quiz Info -->
            <div class="card p-6">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">معلومات الاختبار</h3>
              <div class="space-y-3 text-sm">
                <div class="flex justify-between">
                  <span class="text-gray-600">تاريخ الإكمال:</span>
                  <span class="font-medium">{{ formatDate(result.taken_at) }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600">الوقت المستغرق:</span>
                  <span class="font-medium">{{ formatTime(result.time_spent) }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600">عدد الأسئلة:</span>
                  <span class="font-medium">{{ result.total_questions }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600">الإجابات الصحيحة:</span>
                  <span class="font-medium text-success-600">{{ result.correct_answers }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600">الإجابات الخاطئة:</span>
                  <span class="font-medium text-danger-600">{{ result.incorrect_answers }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Error State -->
    <div v-else class="container mx-auto px-4 py-12">
      <div class="text-center">
        <div class="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg class="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"/>
          </svg>
        </div>
        <h3 class="text-xl font-semibold text-gray-900 mb-2">خطأ في تحميل النتائج</h3>
        <p class="text-gray-600 mb-4">{{ quizStore.error }}</p>
        <router-link to="/dashboard" class="btn btn-primary">
          العودة إلى لوحة التحكم
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuizStore } from '@/stores/quiz'
import { Doughnut } from 'vue-chartjs'
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js'

ChartJS.register(ArcElement, Tooltip, Legend)

const route = useRoute()
const router = useRouter()
const quizStore = useQuizStore()

const result = ref(null)

const scoreClass = computed(() => {
  if (!result.value) return { bg: 'bg-gray-100', text: 'text-gray-600' }
  
  const score = result.value.score
  if (score >= 90) return { bg: 'bg-success-100', text: 'text-success-600' }
  if (score >= 70) return { bg: 'bg-yellow-100', text: 'text-yellow-600' }
  if (score >= 50) return { bg: 'bg-orange-100', text: 'text-orange-600' }
  return { bg: 'bg-danger-100', text: 'text-danger-600' }
})

const scoreMessage = computed(() => {
  if (!result.value) return ''
  
  const score = result.value.score
  if (score >= 90) return 'ممتاز! أداء رائع'
  if (score >= 70) return 'جيد جداً! استمر في التقدم'
  if (score >= 50) return 'مقبول، يمكنك التحسن أكثر'
  return 'تحتاج للمزيد من الممارسة'
})

const chartData = computed(() => {
  if (!result.value) return {}
  
  return {
    labels: ['إجابات صحيحة', 'إجابات خاطئة'],
    datasets: [{
      data: [result.value.correct_answers, result.value.incorrect_answers],
      backgroundColor: ['#22c55e', '#ef4444'],
      borderWidth: 0
    }]
  }
})

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'bottom',
      labels: {
        padding: 20,
        usePointStyle: true
      }
    }
  }
}

const formatTime = (seconds) => {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('ar-SA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const retakeQuiz = () => {
  router.push(`/quiz/${result.value.quiz.id}`)
}

const shareResults = () => {
  const shareText = `لقد أكملت اختبار "${result.value.quiz.title}" وحصلت على ${result.value.score}%!`
  
  if (navigator.share) {
    navigator.share({
      title: 'نتائج الاختبار',
      text: shareText,
      url: window.location.href
    })
  } else {
    // Fallback: copy to clipboard
    navigator.clipboard.writeText(shareText + ' ' + window.location.href)
    alert('تم نسخ النتائج إلى الحافظة!')
  }
}

onMounted(async () => {
  const resultId = route.params.id
  const response = await quizStore.fetchResult(resultId)
  
  if (response.success) {
    result.value = response.result
  }
})
</script>
