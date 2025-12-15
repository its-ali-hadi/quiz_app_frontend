<template>
  <div class="min-h-screen">
    <!-- Header -->
    <div class="bg-white shadow-sm border-b border-gray-200">
      <div class="container mx-auto px-4 py-6">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-4 rtl:space-x-reverse">
            <button
              @click="$router.go(-1)"
              class="flex items-center text-gray-600 hover:text-gray-900 transition-colors duration-200"
            >
              <svg class="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/>
              </svg>
              العودة
            </button>
            <div>
              <h1 class="text-3xl font-bold text-gray-900">تعديل الاختبار</h1>
              <p class="mt-2 text-gray-600">تعديل تفاصيل الاختبار والأسئلة</p>
            </div>
          </div>
          <div class="flex items-center space-x-4 rtl:space-x-reverse">
            <button
              @click="saveQuiz"
              :disabled="isSaving"
              class="btn btn-primary"
            >
              {{ isSaving ? 'جاري الحفظ...' : 'حفظ التغييرات' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="isLoading" class="container mx-auto px-4 py-12">
      <div class="flex items-center justify-center">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        <span class="mr-3 text-gray-600">جاري تحميل الاختبار...</span>
      </div>
    </div>

    <!-- Edit Form -->
    <div v-else-if="quiz" class="container mx-auto px-4 py-8">
      <div class="max-w-4xl mx-auto">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <!-- Main Form -->
          <div class="lg:col-span-2 space-y-6">
            <!-- Quiz Details -->
            <div class="card p-6">
              <h3 class="text-lg font-semibold text-gray-900 mb-6">تفاصيل الاختبار</h3>
              <form class="space-y-4">
                <div>
                  <label for="title" class="block text-sm font-medium text-gray-700 mb-1">
                    عنوان الاختبار
                  </label>
                  <input
                    id="title"
                    v-model="quiz.title"
                    type="text"
                    class="input"
                    :class="{ 'border-red-500': errors.title }"
                    placeholder="أدخل عنوان الاختبار"
                  />
                  <p v-if="errors.title" class="mt-1 text-sm text-red-600">{{ errors.title }}</p>
                </div>

                <div>
                  <label for="description" class="block text-sm font-medium text-gray-700 mb-1">
                    وصف الاختبار
                  </label>
                  <textarea
                    id="description"
                    v-model="quiz.description"
                    rows="3"
                    class="input"
                    placeholder="أدخل وصف الاختبار"
                  ></textarea>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label for="category" class="block text-sm font-medium text-gray-700 mb-1">
                      الفئة
                    </label>
                    <select v-model="quiz.category" class="input">
                      <option value="">اختر الفئة</option>
                      <option value="programming">البرمجة</option>
                      <option value="science">العلوم</option>
                      <option value="history">التاريخ</option>
                      <option value="math">الرياضيات</option>
                      <option value="language">اللغات</option>
                    </select>
                  </div>

                  <div>
                    <label for="timeLimit" class="block text-sm font-medium text-gray-700 mb-1">
                      الوقت المحدد (دقيقة)
                    </label>
                    <input
                      id="timeLimit"
                      v-model.number="quiz.time_limit"
                      type="number"
                      min="0"
                      class="input"
                      placeholder="0 = بدون حد زمني"
                    />
                  </div>
                </div>

                <div>
                  <label class="flex items-center">
                    <input
                      v-model="quiz.is_active"
                      type="checkbox"
                      class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    />
                    <span class="mr-2 text-sm text-gray-900">اختبار نشط</span>
                  </label>
                </div>
              </form>
            </div>

            <!-- Questions -->
            <div class="card p-6">
              <div class="flex items-center justify-between mb-6">
                <h3 class="text-lg font-semibold text-gray-900">الأسئلة</h3>
                <button
                  @click="addQuestion"
                  class="btn btn-primary"
                >
                  إضافة سؤال
                </button>
              </div>

              <div v-if="quiz.questions.length === 0" class="text-center py-8">
                <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                  </svg>
                </div>
                <h3 class="text-lg font-medium text-gray-900 mb-2">لا توجد أسئلة</h3>
                <p class="text-gray-600 mb-4">ابدأ بإضافة أسئلة للاختبار</p>
                <button @click="addQuestion" class="btn btn-primary">
                  إضافة سؤال
                </button>
              </div>

              <div v-else class="space-y-6">
                <div
                  v-for="(question, index) in quiz.questions"
                  :key="question.id"
                  class="border border-gray-200 rounded-lg p-4"
                >
                  <div class="flex items-center justify-between mb-4">
                    <h4 class="text-md font-medium text-gray-900">السؤال {{ index + 1 }}</h4>
                    <div class="flex items-center space-x-2 rtl:space-x-reverse">
                      <button
                        @click="moveQuestionUp(index)"
                        :disabled="index === 0"
                        class="text-gray-400 hover:text-gray-600"
                        :class="{ 'opacity-50 cursor-not-allowed': index === 0 }"
                      >
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7"/>
                        </svg>
                      </button>
                      <button
                        @click="moveQuestionDown(index)"
                        :disabled="index === quiz.questions.length - 1"
                        class="text-gray-400 hover:text-gray-600"
                        :class="{ 'opacity-50 cursor-not-allowed': index === quiz.questions.length - 1 }"
                      >
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                        </svg>
                      </button>
                      <button
                        @click="deleteQuestion(index)"
                        class="text-red-600 hover:text-red-800"
                      >
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                        </svg>
                      </button>
                    </div>
                  </div>

                  <div class="space-y-4">
                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-1">
                        نص السؤال
                      </label>
                      <textarea
                        v-model="question.question_text"
                        rows="2"
                        class="input"
                        placeholder="أدخل نص السؤال"
                      ></textarea>
                    </div>

                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-1">
                        الخيارات
                      </label>
                      <div class="space-y-2">
                        <div
                          v-for="(option, optionIndex) in question.options"
                          :key="optionIndex"
                          class="flex items-center space-x-2 rtl:space-x-reverse"
                        >
                          <input
                            v-model="question.correct_option_id"
                            :value="optionIndex"
                            type="radio"
                            :name="`question-${index}`"
                            class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                          />
                          <input
                            v-model="option.option_text"
                            type="text"
                            class="input flex-1"
                            placeholder="أدخل نص الخيار"
                          />
                          <button
                            @click="deleteOption(index, optionIndex)"
                            class="text-red-600 hover:text-red-800"
                          >
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                            </svg>
                          </button>
                        </div>
                        <button
                          @click="addOption(index)"
                          class="text-primary-600 hover:text-primary-800 text-sm font-medium"
                        >
                          + إضافة خيار
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Sidebar -->
          <div class="space-y-6">
            <!-- Quiz Stats -->
            <div class="card p-6">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">إحصائيات الاختبار</h3>
              <div class="space-y-3">
                <div class="flex justify-between">
                  <span class="text-sm text-gray-600">عدد الأسئلة</span>
                  <span class="font-medium">{{ quiz.questions.length }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-sm text-gray-600">إجمالي المحاولات</span>
                  <span class="font-medium">{{ quiz.total_attempts || 0 }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-sm text-gray-600">متوسط النقاط</span>
                  <span class="font-medium">{{ quiz.average_score || 0 }}%</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-sm text-gray-600">تاريخ الإنشاء</span>
                  <span class="font-medium">{{ formatDate(quiz.created_at) }}</span>
                </div>
              </div>
            </div>

            <!-- Actions -->
            <div class="card p-6">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">الإجراءات</h3>
              <div class="space-y-3">
                <button
                  @click="saveQuiz"
                  :disabled="isSaving"
                  class="w-full btn btn-primary"
                >
                  {{ isSaving ? 'جاري الحفظ...' : 'حفظ التغييرات' }}
                </button>
                <button
                  @click="previewQuiz"
                  class="w-full btn btn-secondary"
                >
                  معاينة الاختبار
                </button>
                <router-link
                  to="/admin/quizzes"
                  class="w-full btn btn-secondary block text-center"
                >
                  العودة للقائمة
                </router-link>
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
        <h3 class="text-xl font-semibold text-gray-900 mb-2">خطأ في تحميل الاختبار</h3>
        <p class="text-gray-600 mb-4">لم يتم العثور على الاختبار المطلوب</p>
        <router-link to="/admin/quizzes" class="btn btn-primary">
          العودة للقائمة
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const isLoading = ref(true)
const isSaving = ref(false)
const quiz = ref(null)
const errors = ref({})

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('ar-SA', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const addQuestion = () => {
  const newQuestion = {
    id: Date.now(),
    question_text: '',
    options: [
      { option_text: '' },
      { option_text: '' },
      { option_text: '' },
      { option_text: '' }
    ],
    correct_option_id: 0
  }
  quiz.value.questions.push(newQuestion)
}

const deleteQuestion = (index) => {
  if (confirm('هل أنت متأكد من حذف هذا السؤال؟')) {
    quiz.value.questions.splice(index, 1)
  }
}

const moveQuestionUp = (index) => {
  if (index > 0) {
    const questions = quiz.value.questions
    const temp = questions[index]
    questions[index] = questions[index - 1]
    questions[index - 1] = temp
  }
}

const moveQuestionDown = (index) => {
  if (index < quiz.value.questions.length - 1) {
    const questions = quiz.value.questions
    const temp = questions[index]
    questions[index] = questions[index + 1]
    questions[index + 1] = temp
  }
}

const addOption = (questionIndex) => {
  quiz.value.questions[questionIndex].options.push({ option_text: '' })
}

const deleteOption = (questionIndex, optionIndex) => {
  if (quiz.value.questions[questionIndex].options.length > 2) {
    quiz.value.questions[questionIndex].options.splice(optionIndex, 1)
    if (quiz.value.questions[questionIndex].correct_option_id >= optionIndex) {
      quiz.value.questions[questionIndex].correct_option_id = Math.max(0, quiz.value.questions[questionIndex].correct_option_id - 1)
    }
  }
}

const saveQuiz = async () => {
  isSaving.value = true
  errors.value = {}

  try {
    if (!quiz.value.title.trim()) {
      errors.value.title = 'عنوان الاختبار مطلوب'
    }
    if (quiz.value.questions.length === 0) {
      errors.value.questions = 'يجب إضافة سؤال واحد على الأقل'
    }
    if (Object.keys(errors.value).length > 0) {
      isSaving.value = false
      return
    }

    const response = await fetch(`http://localhost:3000/api/admin/quizzes/${quiz.value.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify(quiz.value)
    })

    const data = await response.json()
    if (!response.ok) throw new Error(data.message || 'فشل في حفظ التعديلات')

    console.log('Quiz updated:', data)
    router.push('/admin/quizzes')
  } catch (error) {
    console.error('Error saving quiz:', error)
  } finally {
    isSaving.value = false
  }
}

const previewQuiz = () => {
  router.push(`/quiz/${quiz.value.id}`)
}

const loadQuiz = async () => {
  try {
    const quizId = route.params.id
    const response = await fetch(`http://localhost:3000/api/admin/quizzes/${quizId}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
    const data = await response.json()
    if (!response.ok) throw new Error(data.message || 'فشل في تحميل الاختبار')

    quiz.value = data
  } catch (error) {
    console.error('Error loading quiz:', error)
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  loadQuiz()
})
</script>