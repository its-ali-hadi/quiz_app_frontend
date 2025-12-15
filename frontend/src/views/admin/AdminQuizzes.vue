<template>
  <div class="min-h-screen">
    <!-- Header -->
    <div class="bg-white shadow-sm border-b border-gray-200">
      <div class="container mx-auto px-4 py-6">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 class="text-3xl font-bold text-gray-900">إدارة الاختبارات</h1>
            <p class="mt-2 text-gray-600">إدارة جميع الاختبارات في النظام</p>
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
        <span class="mr-3 text-gray-600">جاري تحميل الاختبارات...</span>
      </div>
    </div>

    <!-- Quizzes Management -->
    <div v-else class="container mx-auto px-4 py-8">
      <!-- Filters and Search -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">البحث</label>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="البحث في الاختبارات..."
              class="input"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">الفئة</label>
            <select v-model="selectedCategory" class="input">
              <option value="">جميع الفئات</option>
              <option value="programming">البرمجة</option>
              <option value="science">العلوم</option>
              <option value="history">التاريخ</option>
              <option value="math">الرياضيات</option>
              <option value="language">اللغات</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">الحالة</label>
            <select v-model="selectedStatus" class="input">
              <option value="">جميع الحالات</option>
              <option value="active">نشط</option>
              <option value="inactive">غير نشط</option>
              <option value="draft">مسودة</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Quizzes Table -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div v-if="filteredQuizzes.length === 0" class="text-center py-12">
          <div class="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
            </svg>
          </div>
          <h3 class="text-xl font-semibold text-gray-900 mb-2">لا توجد اختبارات</h3>
          <p class="text-gray-600 mb-4">ابدأ بإنشاء اختبارات جديدة</p>
          <router-link to="/admin/quiz/create" class="btn btn-primary">
            إنشاء اختبار
          </router-link>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  الاختبار
                </th>
                <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  الفئة
                </th>
                <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  الأسئلة
                </th>
                <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  المحاولات
                </th>
                <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  الحالة
                </th>
                <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  تاريخ الإنشاء
                </th>
                <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  الإجراءات
                </th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-for="quiz in filteredQuizzes" :key="quiz.id" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="flex items-center">
                    <div class="flex-shrink-0 h-10 w-10">
                      <div class="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                        <span class="text-primary-600 font-medium text-sm">Q</span>
                      </div>
                    </div>
                    <div class="mr-4">
                      <div class="text-sm font-medium text-gray-900">{{ quiz.title }}</div>
                      <div class="text-sm text-gray-500">{{ quiz.description }}</div>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                    {{ quiz.category }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {{ quiz.questions_count }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {{ quiz.total_attempts }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                        :class="{
                          'bg-success-100 text-success-800': quiz.status === 'active',
                          'bg-gray-100 text-gray-800': quiz.status === 'inactive',
                          'bg-yellow-100 text-yellow-800': quiz.status === 'draft'
                        }">
                    {{ getStatusText(quiz.status) }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {{ formatDate(quiz.created_at) }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div class="flex items-center space-x-2 rtl:space-x-reverse">
                    <router-link
                      :to="`/admin/quiz/${quiz.id}/edit`"
                      class="text-primary-600 hover:text-primary-900"
                    >
                      تعديل
                    </router-link>
                    <button
                      @click="toggleQuizStatus(quiz)"
                      class="text-yellow-600 hover:text-yellow-900"
                    >
                      {{ quiz.status === 'active' ? 'إيقاف' : 'تفعيل' }}
                    </button>
                    <button
                      @click="deleteQuiz(quiz)"
                      class="text-red-600 hover:text-red-900"
                    >
                      حذف
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Pagination -->
      <div v-if="filteredQuizzes.length > 0" class="mt-6 flex items-center justify-between">
        <div class="text-sm text-gray-700">
          عرض {{ filteredQuizzes.length }} من {{ quizzes.length }} اختبار
        </div>
        <div class="flex items-center space-x-2 rtl:space-x-reverse">
          <button
            @click="currentPage = Math.max(1, currentPage - 1)"
            :disabled="currentPage === 1"
            class="btn btn-secondary"
            :class="{ 'opacity-50 cursor-not-allowed': currentPage === 1 }"
          >
            السابق
          </button>
          <span class="text-sm text-gray-700">
            صفحة {{ currentPage }} من {{ totalPages }}
          </span>
          <button
            @click="currentPage = Math.min(totalPages, currentPage + 1)"
            :disabled="currentPage === totalPages"
            class="btn btn-secondary"
            :class="{ 'opacity-50 cursor-not-allowed': currentPage === totalPages }"
          >
            التالي
          </button>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <h3 class="text-lg font-semibold text-red-900 mb-4">تأكيد الحذف</h3>
        <p class="text-gray-600 mb-6">
          هل أنت متأكد من أنك تريد حذف الاختبار "{{ quizToDelete?.title }}"؟ هذا الإجراء لا يمكن التراجع عنه.
        </p>
        <div class="flex space-x-4 rtl:space-x-reverse">
          <button
            @click="showDeleteModal = false"
            class="btn btn-secondary flex-1"
          >
            إلغاء
          </button>
          <button
            @click="confirmDelete"
            class="btn btn-danger flex-1"
          >
            حذف
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const isLoading = ref(true)
const quizzes = ref([])
const searchQuery = ref('')
const selectedCategory = ref('')
const selectedStatus = ref('')
const currentPage = ref(1)
const itemsPerPage = 10
const showDeleteModal = ref(false)
const quizToDelete = ref(null)

const filteredQuizzes = computed(() => {
  let filtered = quizzes.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(quiz =>
      quiz.title.toLowerCase().includes(query) ||
      (quiz.description && quiz.description.toLowerCase().includes(query))
    )
  }

  if (selectedCategory.value) {
    filtered = filtered.filter(quiz => quiz.category === selectedCategory.value)
  }

  if (selectedStatus.value) {
    filtered = filtered.filter(quiz => quiz.status === selectedStatus.value)
  }

  return filtered
})

const totalPages = computed(() => {
  return Math.ceil(filteredQuizzes.value.length / itemsPerPage)
})

const getStatusText = (status) => {
  const statusMap = {
    active: 'نشط',
    inactive: 'غير نشط',
    draft: 'مسودة'
  }
  return statusMap[status] || status
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('ar-SA', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const toggleQuizStatus = async (quiz) => {
  try {
    const response = await fetch(`http://localhost:3000/api/admin/quizzes/${quiz.id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({
        status: quiz.status === 'active' ? 'inactive' : 'active'
      })
    })

    const data = await response.json()
    if (!response.ok) throw new Error(data.message || 'فشل في تحديث الحالة')

    quiz.status = data.status
  } catch (error) {
    console.error('Error toggling quiz status:', error)
  }
}

const deleteQuiz = (quiz) => {
  quizToDelete.value = quiz
  showDeleteModal.value = true
}

const confirmDelete = async () => {
  try {
    const response = await fetch(`http://localhost:3000/api/admin/quizzes/${quizToDelete.value.id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })

    if (!response.ok) throw new Error('فشل في حذف الاختبار')

    quizzes.value = quizzes.value.filter(q => q.id !== quizToDelete.value.id)
    showDeleteModal.value = false
    quizToDelete.value = null
  } catch (error) {
    console.error('Error deleting quiz:', error)
  }
}

const loadQuizzes = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/admin/quizzes', {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })

    const data = await response.json()
    if (!response.ok) throw new Error(data.message || 'فشل في جلب الاختبارات')

    quizzes.value = data
  } catch (error) {
    console.error('Error loading quizzes:', error)
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  loadQuizzes()
})
</script>