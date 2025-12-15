<template>
  <div class="min-h-screen">
    <!-- Header -->
    <div class="bg-white shadow-sm border-b border-gray-200">
      <div class="container mx-auto px-4 py-6">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 class="text-3xl font-bold text-gray-900">الاختبارات المتاحة</h1>
            <p class="mt-2 text-gray-600">اختر الاختبار الذي تريد حله</p>
          </div>
          <div class="mt-4 md:mt-0">
            <div class="flex items-center space-x-4 rtl:space-x-reverse">
              <select
                v-model="selectedCategory"
                class="input w-auto"
              >
                <option value="">جميع الفئات</option>
                <option value="programming">البرمجة</option>
                <option value="science">العلوم</option>
                <option value="history">التاريخ</option>
                <option value="math">الرياضيات</option>
                <option value="language">اللغات</option>
              </select>
              <input
                v-model="searchQuery"
                type="text"
                placeholder="البحث في الاختبارات..."
                class="input w-64"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="quizStore.isLoading" class="container mx-auto px-4 py-12">
      <div class="flex items-center justify-center">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        <span class="mr-3 text-gray-600">جاري تحميل الاختبارات...</span>
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="quizStore.error" class="container mx-auto px-4 py-12">
      <div class="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-center">
        {{ quizStore.error }}
      </div>
    </div>

    <!-- Quizzes Grid -->
    <div v-else class="container mx-auto px-4 py-8">
      <div v-if="filteredQuizzes.length === 0" class="text-center py-12">
        <div class="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg class="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
          </svg>
        </div>
        <h3 class="text-xl font-semibold text-gray-900 mb-2">لا توجد اختبارات</h3>
        <p class="text-gray-600">لم يتم العثور على اختبارات تطابق معايير البحث</p>
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
          v-for="quiz in filteredQuizzes"
          :key="quiz.id"
          class="quiz-card"
          @click="startQuiz(quiz)"
        >
          <div class="flex items-start justify-between mb-4">
            <div class="flex-1">
              <h3 class="text-xl font-semibold text-gray-900 mb-2">{{ quiz.title }}</h3>
              <p class="text-gray-600 text-sm mb-3">{{ quiz.description }}</p>
            </div>
            <div class="flex-shrink-0">
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                {{ quiz.category }}
              </span>
            </div>
          </div>

          <div class="flex items-center justify-between text-sm text-gray-500 mb-4">
            <div class="flex items-center space-x-4 rtl:space-x-reverse">
              <span class="flex items-center">
                <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                {{ quiz.questions_count }} سؤال
              </span>
              <span v-if="quiz.time_limit" class="flex items-center">
                <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                {{ quiz.time_limit }} دقيقة
              </span>
            </div>
            <div class="text-xs">
              {{ formatDate(quiz.created_at) }}
            </div>
          </div>

          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-2 rtl:space-x-reverse">
              <div class="flex items-center">
                <div class="flex -space-x-2">
                  <div
                    v-for="(user, index) in quiz.recent_takers?.slice(0, 3)"
                    :key="user.id"
                    class="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center text-xs font-medium text-primary-600 border-2 border-white"
                    :style="{ zIndex: 10 - index }"
                  >
                    {{ user.name.charAt(0).toUpperCase() }}
                  </div>
                </div>
                <span class="mr-2 text-xs text-gray-500">
                  {{ quiz.total_attempts }} محاولة
                </span>
              </div>
            </div>
            <button class="btn btn-primary text-sm">
              ابدأ الاختبار
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useQuizStore } from '@/stores/quiz'

const router = useRouter()
const quizStore = useQuizStore()

const searchQuery = ref('')
const selectedCategory = ref('')

const filteredQuizzes = computed(() => {
  let quizzes = quizStore.quizzes

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    quizzes = quizzes.filter(quiz => 
      quiz.title.toLowerCase().includes(query) ||
      quiz.description.toLowerCase().includes(query)
    )
  }

  if (selectedCategory.value) {
    quizzes = quizzes.filter(quiz => quiz.category === selectedCategory.value)
  }

  return quizzes
})

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('ar-SA', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const startQuiz = (quiz) => {
  router.push(`/quiz/${quiz.id}`)
}

onMounted(async () => {
  await quizStore.fetchQuizzes()
})
</script>
