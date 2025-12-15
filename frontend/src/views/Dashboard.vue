<template>
  <div class="min-h-screen">
    <!-- Header -->
    <div class="bg-white shadow-sm border-b border-gray-200">
      <div class="container mx-auto px-4 py-6">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 class="text-3xl font-bold text-gray-900">لوحة التحكم</h1>
            <p class="mt-2 text-gray-600">مرحباً {{ authStore.userName }}، إليك ملخص أدائك</p>
          </div>
          <div class="mt-4 md:mt-0">
            <router-link to="/quizzes" class="btn btn-primary">
              تصفح الاختبارات
            </router-link>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="isLoading" class="container mx-auto px-4 py-12">
      <div class="flex items-center justify-center">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        <span class="mr-3 text-gray-600">جاري تحميل البيانات...</span>
      </div>
    </div>

    <!-- Dashboard Content -->
    <div v-else class="container mx-auto px-4 py-8">
      <!-- Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div class="card p-6">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                <svg class="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                </svg>
              </div>
            </div>
            <div class="mr-4">
              <p class="text-sm font-medium text-gray-600">إجمالي الاختبارات</p>
              <p class="text-2xl font-semibold text-gray-900">{{ stats.totalQuizzes }}</p>
            </div>
          </div>
        </div>

        <div class="card p-6">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-12 h-12 bg-success-100 rounded-lg flex items-center justify-center">
                <svg class="w-6 h-6 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
            </div>
            <div class="mr-4">
              <p class="text-sm font-medium text-gray-600">اختبارات مكتملة</p>
              <p class="text-2xl font-semibold text-gray-900">{{ stats.completedQuizzes }}</p>
            </div>
          </div>
        </div>

        <div class="card p-6">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <svg class="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/>
                </svg>
              </div>
            </div>
            <div class="mr-4">
              <p class="text-sm font-medium text-gray-600">متوسط النقاط</p>
              <p class="text-2xl font-semibold text-gray-900">{{ stats.averageScore }}%</p>
            </div>
          </div>
        </div>

        <div class="card p-6">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <svg class="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
            </div>
            <div class="mr-4">
              <p class="text-sm font-medium text-gray-600">الوقت الإجمالي</p>
              <p class="text-2xl font-semibold text-gray-900">{{ formatTime(stats.totalTime) }}</p>
            </div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Recent Results -->
        <div class="lg:col-span-2">
          <div class="card p-6">
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-xl font-semibold text-gray-900">النتائج الأخيرة</h2>
              <router-link to="/results" class="text-primary-600 hover:text-primary-500 text-sm font-medium">
                عرض الكل
              </router-link>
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

        <!-- Sidebar -->
        <div class="space-y-6">
          <!-- Performance Chart -->
          <div class="card p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">أداء الاختبارات</h3>
            <div class="h-64">
              <Line 
                :data="performanceChartData"
                :options="performanceChartOptions"
              />
            </div>
          </div>

          <!-- Quick Actions -->
          <div class="card p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">إجراءات سريعة</h3>
            <div class="space-y-3">
              <router-link to="/quizzes" class="w-full btn btn-primary block text-center">
                تصفح الاختبارات
              </router-link>
              <router-link to="/profile" class="w-full btn btn-secondary block text-center">
                الملف الشخصي
              </router-link>
              <router-link
                v-if="authStore.isAdmin"
                to="/admin"
                class="w-full btn btn-secondary block text-center"
              >
                لوحة الإدارة
              </router-link>
            </div>
          </div>

          <!-- Progress -->
          <div class="card p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">التقدم</h3>
            <div class="space-y-4">
              <div>
                <div class="flex justify-between text-sm mb-1">
                  <span class="text-gray-600">اختبارات هذا الشهر</span>
                  <span class="font-medium">{{ stats.thisMonthQuizzes }}</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                  <div
                    class="bg-primary-600 h-2 rounded-full transition-all duration-300"
                    :style="{ width: `${(stats.thisMonthQuizzes / 10) * 100}%` }"
                  ></div>
                </div>
              </div>
              <div>
                <div class="flex justify-between text-sm mb-1">
                  <span class="text-gray-600">معدل التحسن</span>
                  <span class="font-medium text-success-600">+{{ stats.improvementRate }}%</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                  <div
                    class="bg-success-600 h-2 rounded-full transition-all duration-300"
                    :style="{ width: `${Math.min(stats.improvementRate, 100)}%` }"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useQuizStore } from '@/stores/quiz'
import { Line } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
)

const authStore = useAuthStore()
const quizStore = useQuizStore()

const isLoading = ref(true)
const stats = ref({
  totalQuizzes: 0,
  completedQuizzes: 0,
  averageScore: 0,
  thisMonthQuizzes: 0,
  improvementRate: 0
})
const recentResults = ref([])

const performanceChartData = computed(() => {
  const labels = recentResults.value.map(result =>
    new Date(result.taken_at).toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' })
  )
  const scores = recentResults.value.map(result => result.score)

  return {
    labels,
    datasets: [{
      label: 'النقاط',
      data: scores,
      borderColor: '#3b82f6',
      backgroundColor: 'rgba(59, 130, 246, 0.1)',
      tension: 0.4,
      fill: true
    }]
  }
})

const performanceChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false }
  },
  scales: {
    y: {
      beginAtZero: true,
      max: 100,
      ticks: {
        callback: function(value) {
          return value + '%'
        }
      }
    }
  }
}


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
    // جلب كل النتائج الخاصة بالمستخدم
    await quizStore.fetchResults()
    const results = quizStore.results

    // آخر 5 نتائج فقط
    recentResults.value = results.slice(0, 5)

    // إحصائيات
    const total = results.length
    const avgScore = total > 0
  ? Math.round(results.reduce((sum, r) => sum + (parseFloat(r.score) || 0), 0) / total)
  : 0

    const thisMonth = results.filter(r => {
      const resultDate = new Date(r.taken_at)
      const now = new Date()
      return resultDate.getMonth() === now.getMonth() && resultDate.getFullYear() === now.getFullYear()
    }).length

    // معدل التحسن: نقارن متوسط آخر 5 نتائج مع متوسط 5 نتائج قبلها
    let improvement = 0
if (results.length >= 10) {
  const last5 = results.slice(0, 5)
  const prev5 = results.slice(5, 10)

  const avgLast5 = last5.reduce((s, r) => s + (parseFloat(r.score) || 0), 0) / last5.length
  const avgPrev5 = prev5.reduce((s, r) => s + (parseFloat(r.score) || 0), 0) / prev5.length

  if (avgPrev5 > 0) {
    improvement = Math.round(((avgLast5 - avgPrev5) / avgPrev5) * 100)
  } else {
    improvement = 0
  }
}

    stats.value = {
      totalQuizzes: total,
      completedQuizzes: total,
      averageScore: avgScore,
      thisMonthQuizzes: thisMonth,
      improvementRate: improvement,
      totalTime: results.reduce((sum, r) => sum + (r.time_spent || 0), 0)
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