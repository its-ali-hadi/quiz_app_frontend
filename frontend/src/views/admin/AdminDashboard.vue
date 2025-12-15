<template>
  <div class="min-h-screen">
    <!-- Header -->
    <div class="bg-white shadow-sm border-b border-gray-200">
      <div class="container mx-auto px-4 py-6">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 class="text-3xl font-bold text-gray-900">لوحة الإدارة</h1>
            <p class="mt-2 text-gray-600">إدارة النظام والاختبارات والمستخدمين</p>
          </div>
          <div class="mt-4 md:mt-0">
            <router-link to="/admin/quiz/create" class="btn btn-primary">
              إنشاء اختبار جديد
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
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"/>
                </svg>
              </div>
            </div>
            <div class="mr-4">
              <p class="text-sm font-medium text-gray-600">إجمالي المستخدمين</p>
              <p class="text-2xl font-semibold text-gray-900">{{ stats.totalUsers }}</p>
            </div>
          </div>
        </div>

        <div class="card p-6">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <svg class="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
              <div class="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <svg class="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Recent Quizzes -->
        <div class="lg:col-span-2">
          <div class="card p-6">
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-xl font-semibold text-gray-900">الاختبارات الأخيرة</h2>
              <router-link to="/admin/quizzes" class="text-primary-600 hover:text-primary-500 text-sm font-medium">
                عرض الكل
              </router-link>
            </div>

            <div v-if="recentQuizzes.length === 0" class="text-center py-8">
              <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                </svg>
              </div>
              <h3 class="text-lg font-medium text-gray-900 mb-2">لا توجد اختبارات بعد</h3>
              <p class="text-gray-600 mb-4">ابدأ بإنشاء اختبارات جديدة</p>
              <router-link to="/admin/quiz/create" class="btn btn-primary">
                إنشاء اختبار
              </router-link>
            </div>

            <div v-else class="space-y-4">
              <div
                v-for="quiz in recentQuizzes"
                :key="quiz.id"
                class="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200"
              >
                <div class="flex items-center space-x-4 rtl:space-x-reverse">
                  <div class="flex-shrink-0">
                    <div class="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                      <span class="text-primary-600 font-medium text-sm">Q</span>
                    </div>
                  </div>
                  <div>
                    <h3 class="text-sm font-medium text-gray-900">{{ quiz.title }}</h3>
                    <p class="text-sm text-gray-500">{{ quiz.questions_count }} سؤال • {{ quiz.category }}</p>
                  </div>
                </div>
                <div class="flex items-center space-x-4 rtl:space-x-reverse">
                  <div class="text-right">
                    <p class="text-sm text-gray-600">{{ quiz.total_attempts }} محاولة</p>
                    <p class="text-xs text-gray-500">{{ formatDate(quiz.created_at) }}</p>
                  </div>
                  <router-link
                    :to="`/admin/quiz/${quiz.id}/edit`"
                    class="text-primary-600 hover:text-primary-500 text-sm font-medium"
                  >
                    تعديل
                  </router-link>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Sidebar -->
        <div class="space-y-6">
          <!-- Quick Actions -->
          <div class="card p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">إجراءات سريعة</h3>
            <div class="space-y-3">
              <router-link to="/admin/quiz/create" class="w-full btn btn-primary block text-center">
                إنشاء اختبار جديد
              </router-link>
              <router-link to="/admin/quizzes" class="w-full btn btn-secondary block text-center">
                إدارة الاختبارات
              </router-link>
              <router-link to="/dashboard" class="w-full btn btn-secondary block text-center">
                لوحة التحكم
              </router-link>
            </div>
          </div>

          <!-- System Status -->
          <div class="card p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">حالة النظام</h3>
            <div class="space-y-3">
              <div class="flex justify-between items-center">
                <span class="text-sm text-gray-600">حالة الخادم</span>
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-success-100 text-success-800">
                  نشط
                </span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-sm text-gray-600">قاعدة البيانات</span>
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-success-100 text-success-800">
                  متصلة
                </span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-sm text-gray-600">آخر نسخة احتياطية</span>
                <span class="text-sm font-medium">{{ formatDate(new Date()) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

const isLoading = ref(true)
const stats = ref({
  totalQuizzes: 0,
  totalUsers: 0,
  completedQuizzes: 0,
  averageScore: 0
})
const recentQuizzes = ref([])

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
    // 1. جلب الإحصائيات
    const statsRes = await fetch('http://localhost:3000/api/admin/stats', {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
    if (!statsRes.ok) throw new Error('فشل في جلب الإحصائيات')
    const statsData = await statsRes.json()
    stats.value = statsData

    // 2. جلب آخر الاختبارات
    const quizzesRes = await fetch('http://localhost:3000/api/admin/quizzes/recent', {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
    if (!quizzesRes.ok) throw new Error('فشل في جلب الاختبارات الأخيرة')
    const quizzesData = await quizzesRes.json()
    recentQuizzes.value = quizzesData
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