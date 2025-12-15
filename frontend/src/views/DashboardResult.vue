<template>
  <div class="lg:col-span-2">
          <div class="card p-6">
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-xl font-semibold text-gray-900">جميع النتائج</h2>
            </div>

            <div v-if="recentResults.length === 0" class="text-center py-8">
              <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                </svg>
              </div>
              <h3 class="text-lg font-medium text-gray-900 mb-2">لا توجد نتائج بعد</h3>
              <p class="text-gray-600 mb-4">ابدأ بحل الاختبارات لرؤية نتائجك هنا</p>
              <router-link to="/quizzes" class="btn btn-primary">
                تصفح الاختبارات
              </router-link>
            </div>

            <div v-else class="space-y-4">
              <div
                v-for="result in recentResults"
                :key="result.id"
                class="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200"
              >
                <div class="flex items-center space-x-4 rtl:space-x-reverse">
                  <div class="flex-shrink-0">
                    <div class="w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium"
                         :class="{
                           'bg-success-100 text-success-600': result.score >= 70,
                           'bg-yellow-100 text-yellow-600': result.score >= 50 && result.score < 70,
                           'bg-danger-100 text-danger-600': result.score < 50
                         }">
                      {{ result.score }}%
                    </div>
                  </div>
                  <div>
                    <h3 class="text-sm font-medium text-gray-900">{{ result.quiz_title }}</h3>
                    <p class="text-sm text-gray-500">{{ formatDate(result.taken_at) }}</p>
                  </div>
                </div>
                <div class="flex items-center space-x-4 rtl:space-x-reverse">
                  <div class="text-right">
                    <p class="text-sm text-gray-600">{{ result.correct_answers }}/{{ result.total_questions }}</p>
                    <p class="text-xs text-gray-500">{{ formatTime(result.time_spent) }}</p>
                  </div>
                  <router-link
                    :to="`/results/${result.id}`"
                    class="text-primary-600 hover:text-primary-500 text-sm font-medium"
                  >
                    عرض التفاصيل
                  </router-link>
                </div>
              </div>
            </div>
          </div>
        </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useQuizStore } from '@/stores/quiz'
const isLoading = ref(true)
const stats = ref({
  totalQuizzes: 0,
  completedQuizzes: 0,
  averageScore: 0,
  totalTime: 0,
  thisMonthQuizzes: 0,
  improvementRate: 0
})
const recentResults = ref([])
const quizStore = useQuizStore()
const formatTime = (seconds) => {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  
  if (hours > 0) {
    return `${hours}س ${minutes}د`
  }
  return `${minutes}د`
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('ar-SA', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}


const loadDashboardData = async () => {
  try {
    // Load recent results
    await quizStore.fetchResults()
    recentResults.value = quizStore.results.slice().sort((a, b) => new Date(b.taken_at) - new Date(a.taken_at))
    
    // Calculate stats
    const results = quizStore.results
    stats.value = {
      totalQuizzes: results.length,
      completedQuizzes: results.length,
      averageScore: results.length > 0 ? Math.round(results.reduce((sum, r) => sum + r.score, 0) / results.length) : 0,
      totalTime: results.reduce((sum, r) => sum + (r.time_spent || 0), 0),
      thisMonthQuizzes: results.filter(r => {
        const resultDate = new Date(r.taken_at)
        const now = new Date()
        return resultDate.getMonth() === now.getMonth() && resultDate.getFullYear() === now.getFullYear()
      }).length,
      improvementRate: 15 // This would be calculated based on historical data
    }
  } catch (error) {
    console.error('Error loading dashboard data:', error)
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  loadDashboardData()
})
</script>