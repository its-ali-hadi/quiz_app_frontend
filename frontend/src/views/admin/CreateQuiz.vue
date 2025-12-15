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
              <h1 class="text-3xl font-bold text-gray-900">إنشاء اختبار جديد</h1>
              <p class="mt-2 text-gray-600">إنشاء اختبار جديد مع الأسئلة والخيارات</p>
            </div>
          </div>
          <div class="flex items-center space-x-4 rtl:space-x-reverse">
            <button
              @click="saveQuiz"
              :disabled="isSaving"
              class="btn btn-primary"
            >
              {{ isSaving ? 'جاري الحفظ...' : 'إنشاء الاختبار' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Create Form -->
    <div class="container mx-auto px-4 py-8">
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
                    عنوان الاختبار *
                  </label>
                  <input
                    id="title"
                    v-model="quiz.title"
                    type="text"
                    class="input"
                    :class="{ 'border-red-500': errors.title }"
                    placeholder="أدخل عنوان الاختبار"
                    required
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
                      الفئة *
                    </label>
                    <select v-model="quiz.category" class="input" :class="{ 'border-red-500': errors.category }" required>
                      <option value="">اختر الفئة</option>
                      <option value="programming">البرمجة</option>
                      <option value="science">العلوم</option>
                      <option value="history">التاريخ</option>
                      <option value="math">الرياضيات</option>
                      <option value="language">اللغات</option>
                    </select>
                    <p v-if="errors.category" class="mt-1 text-sm text-red-600">{{ errors.category }}</p>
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
                    <span class="mr-2 text-sm text-gray-900">تفعيل الاختبار فوراً</span>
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
                        نص السؤال *
                      </label>
                      <textarea
                        v-model="question.question_text"
                        rows="2"
                        class="input"
                        :class="{ 'border-red-500': errors[`question_${index}_text`] }"
                        placeholder="أدخل نص السؤال"
                        required
                      ></textarea>
                      <p v-if="errors[`question_${index}_text`]" class="mt-1 text-sm text-red-600">{{ errors[`question_${index}_text`] }}</p>
                    </div>

                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-1">
                        الخيارات *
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
                            required
                          />
                          <input
                            v-model="option.option_text"
                            type="text"
                            class="input flex-1"
                            :class="{ 'border-red-500': errors[`question_${index}_option_${optionIndex}`] }"
                            placeholder="أدخل نص الخيار"
                            required
                          />
                          <button
                            @click="deleteOption(index, optionIndex)"
                            :disabled="question.options.length <= 2"
                            class="text-red-600 hover:text-red-800"
                            :class="{ 'opacity-50 cursor-not-allowed': question.options.length <= 2 }"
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
                      <p v-if="errors[`question_${index}_correct`]" class="mt-1 text-sm text-red-600">{{ errors[`question_${index}_correct`] }}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Sidebar -->
          <div class="space-y-6">
            <!-- Quiz Preview -->
            <div class="card p-6">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">معاينة الاختبار</h3>
              <div class="space-y-3">
                <div>
                  <h4 class="font-medium text-gray-900">{{ quiz.title || 'عنوان الاختبار' }}</h4>
                  <p class="text-sm text-gray-600">{{ quiz.description || 'وصف الاختبار' }}</p>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-gray-600">الفئة:</span>
                  <span class="font-medium">{{ getCategoryText(quiz.category) }}</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-gray-600">الوقت المحدد:</span>
                  <span class="font-medium">{{ quiz.time_limit || 0 }} دقيقة</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-gray-600">عدد الأسئلة:</span>
                  <span class="font-medium">{{ quiz.questions.length }}</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-gray-600">الحالة:</span>
                  <span class="font-medium" :class="quiz.is_active ? 'text-success-600' : 'text-gray-600'">
                    {{ quiz.is_active ? 'نشط' : 'غير نشط' }}
                  </span>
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
                  {{ isSaving ? 'جاري الحفظ...' : 'إنشاء الاختبار' }}
                </button>
                <button
                  @click="saveAsDraft"
                  :disabled="isSaving"
                  class="w-full btn btn-secondary"
                >
                  حفظ كمسودة
                </button>
                <router-link
                  to="/admin/quizzes"
                  class="w-full btn btn-secondary block text-center"
                >
                  إلغاء
                </router-link>
              </div>
            </div>

            <!-- Tips -->
            <div class="card p-6">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">نصائح</h3>
              <div class="space-y-3 text-sm text-gray-600">
                <div class="flex items-start space-x-2 rtl:space-x-reverse">
                  <svg class="w-4 h-4 text-primary-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                  </svg>
                  <span>أضف عنوان واضح ومفهوم للاختبار</span>
                </div>
                <div class="flex items-start space-x-2 rtl:space-x-reverse">
                  <svg class="w-4 h-4 text-primary-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                  </svg>
                  <span>اكتب أسئلة واضحة ومحددة</span>
                </div>
                <div class="flex items-start space-x-2 rtl:space-x-reverse">
                  <svg class="w-4 h-4 text-primary-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                  </svg>
                  <span>تأكد من تحديد الإجابة الصحيحة لكل سؤال</span>
                </div>
                <div class="flex items-start space-x-2 rtl:space-x-reverse">
                  <svg class="w-4 h-4 text-primary-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                  </svg>
                  <span>يمكنك إضافة أو حذف خيارات حسب الحاجة</span>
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
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const isSaving = ref(false)
const errors = ref({})

const quiz = ref({
  title: '',
  description: '',
  category: '',
  time_limit: 0,
  is_active: true,
  questions: []
})

const getCategoryText = (category) => {
  const categoryMap = {
    programming: 'البرمجة',
    science: 'العلوم',
    history: 'التاريخ',
    math: 'الرياضيات',
    language: 'اللغات'
  }
  return categoryMap[category] || 'غير محدد'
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
    // Adjust correct option if necessary
    if (quiz.value.questions[questionIndex].correct_option_id >= optionIndex) {
      quiz.value.questions[questionIndex].correct_option_id = Math.max(0, quiz.value.questions[questionIndex].correct_option_id - 1)
    }
  }
}

const validateForm = () => {
  errors.value = {}
  
  // Validate quiz details
  if (!quiz.value.title.trim()) {
    errors.value.title = 'عنوان الاختبار مطلوب'
  }
  
  if (!quiz.value.category) {
    errors.value.category = 'يجب اختيار فئة للاختبار'
  }
  
  // Validate questions
  if (quiz.value.questions.length === 0) {
    errors.value.questions = 'يجب إضافة سؤال واحد على الأقل'
    return false
  }
  
  quiz.value.questions.forEach((question, questionIndex) => {
    if (!question.question_text.trim()) {
      errors.value[`question_${questionIndex}_text`] = 'نص السؤال مطلوب'
    }
    
    // Check if at least one option is filled
    const hasValidOptions = question.options.some(option => option.option_text.trim())
    if (!hasValidOptions) {
      errors.value[`question_${questionIndex}_options`] = 'يجب إضافة خيار واحد على الأقل'
    }
    
    // Check if correct answer is selected
    const correctOption = question.options[question.correct_option_id]
    if (!correctOption || !correctOption.option_text.trim()) {
      errors.value[`question_${questionIndex}_correct`] = 'يجب تحديد الإجابة الصحيحة'
    }
  })
  
  return Object.keys(errors.value).length === 0
}

// const saveQuiz = async () => {
//   if (!validateForm()) {
//     return
//   }
  
//   isSaving.value = true
  
//   try {
//     // Simulate API call
//     await new Promise(resolve => setTimeout(resolve, 1000))
    
//     console.log('Quiz created:', quiz.value)
//     router.push('/admin/quizzes')
//   } catch (error) {
//     console.error('Error creating quiz:', error)
//   } finally {
//     isSaving.value = false
//   }
// }

const saveQuiz = async () => {
  if (!validateForm()) {
    return
  }

  isSaving.value = true

  try {
    console.log('Saving quiz...', quiz.value)
    const response = await fetch('http://localhost:3000/api/quizzes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // إذا عندك JWT لازم تضيفه هنا
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({
        title: quiz.value.title,
        description: quiz.value.description,
        category: quiz.value.category,
        time_limit: quiz.value.time_limit,
        is_active: quiz.value.is_active,
        questions: quiz.value.questions
      })
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Failed to create quiz')
    }

    // console.log('Quiz created:', data)
    router.push('/admin/quizzes')
  } catch (error) {
    console.error('Error creating quiz:', error)
  } finally {
    isSaving.value = false
  }
}

const saveAsDraft = async () => {
  quiz.value.is_active = false
  await saveQuiz()
}
</script>
