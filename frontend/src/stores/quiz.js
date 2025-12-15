import { defineStore } from 'pinia'
import axios from 'axios'

const API_BASE_URL = 'http://localhost:3000/api'

export const useQuizStore = defineStore('quiz', {
  state: () => ({
    quizzes: [],
    currentQuiz: null,
    currentQuestion: 0,
    answers: {},
    timeRemaining: 0,
    isQuizActive: false,
    results: [],
    isLoading: false,
    error: null,
    timeStarted: null   // ✅ وقت بداية الاختبار
  }),

  getters: {
    totalQuestions: (state) => state.currentQuiz?.questions?.length || 0,
    currentQuestionData: (state) => {
      if (!state.currentQuiz?.questions) return null
      return state.currentQuiz.questions[state.currentQuestion]
    },
    isLastQuestion: (state) => {
      return state.currentQuestion === state.totalQuestions - 1
    },
    isFirstQuestion: (state) => {
      return state.currentQuestion === 0
    },
    progress: (state) => {
      if (state.totalQuestions === 0) return 0
      return ((state.currentQuestion + 1) / state.totalQuestions) * 100
    },
    answeredQuestions: (state) => {
      return Object.keys(state.answers).length
    }
  },

  actions: {
    async fetchQuizzes() {
      this.isLoading = true
      this.error = null
      
      try {
        const response = await axios.get(`${API_BASE_URL}/quizzes`)
        this.quizzes = response.data.quizzes
        return { success: true }
      } catch (error) {
        this.error = error.response?.data?.message || 'فشل في تحميل الاختبارات'
        return { success: false, error: this.error }
      } finally {
        this.isLoading = false
      }
    },

    async fetchQuiz(id) {
      this.isLoading = true
      this.error = null
      
      try {
        const response = await axios.get(`${API_BASE_URL}/quizzes/${id}`)
        this.currentQuiz = response.data.quiz
        return { success: true }
      } catch (error) {
        this.error = error.response?.data?.message || 'فشل في تحميل الاختبار'
        return { success: false, error: this.error }
      } finally {
        this.isLoading = false
      }
    },

    startQuiz(quizId, timeLimit = null) {
  this.currentQuestion = 0
  this.answers = {}
  this.isQuizActive = true
  this.timeStarted = Date.now()   // 👈 نخزن وقت البداية دائمًا

  if (timeLimit) {
    this.timeRemaining = timeLimit * 60
    this.startTimer()
  }
},


    startTimer() {
  if (this.timerId) clearInterval(this.timerId) // 👈 نوقف أي تايمر قديم
  this.timerId = setInterval(() => {
    if (this.timeRemaining > 0) {
      this.timeRemaining--
    } else {
      clearInterval(this.timerId)
      this.timerId = null
      this.finishQuiz()
    }
  }, 1000)
},

    selectAnswer(questionId, optionId) {
      this.answers[questionId] = optionId
    },

    nextQuestion() {
      if (this.currentQuestion < this.totalQuestions - 1) {
        this.currentQuestion++
      }
    },

    previousQuestion() {
      if (this.currentQuestion > 0) {
        this.currentQuestion--
      }
    },

    goToQuestion(index) {
      if (index >= 0 && index < this.totalQuestions) {
        this.currentQuestion = index
      }
    },

    async finishQuiz() {
      if (this.timerId) {
  clearInterval(this.timerId)
  this.timerId = null
}

  this.isQuizActive = false

  try {
    let timeSpent = 0

    if (this.currentQuiz?.time_limit && this.timeRemaining) {
      // إذا عندك وقت محدد
      timeSpent = this.currentQuiz.time_limit * 60 - this.timeRemaining
    } else if (this.timeStarted) {
      // إذا ما عندك وقت محدد
      timeSpent = Math.floor((Date.now() - this.timeStarted) / 1000)
    }

    // fallback: إذا طلع NaN أو سالب نخليه صفر
    if (!timeSpent || timeSpent < 0) timeSpent = 0

    const response = await axios.post(`${API_BASE_URL}/quizzes/${this.currentQuiz.id}/submit`, {
      answers: this.answers,
      timeSpent
    })

    return { success: true, result: response.data.result }
  } catch (error) {
    this.error = error.response?.data?.message || 'فشل في حفظ النتائج'
    return { success: false, error: this.error }
  }
},

    resetQuiz() {
      if (this.timerId) {
  clearInterval(this.timerId)
  this.timerId = null
}

      this.currentQuiz = null
      this.currentQuestion = 0
      this.answers = {}
      this.timeRemaining = 0
      this.isQuizActive = false
      this.timeStarted = null
    },

    async fetchResults() {
      this.isLoading = true
      this.error = null
      
      try {
        const response = await axios.get(`${API_BASE_URL}/results`)
        this.results = response.data.results
        return { success: true }
      } catch (error) {
        this.error = error.response?.data?.message || 'فشل في تحميل النتائج'
        return { success: false, error: this.error }
      } finally {
        this.isLoading = false
      }
    },

    async fetchResult(id) {
      this.isLoading = true
      this.error = null
      
      try {
        const response = await axios.get(`${API_BASE_URL}/results/${id}`)
        return { success: true, result: response.data.result }
      } catch (error) {
        this.error = error.response?.data?.message || 'فشل في تحميل النتيجة'
        return { success: false, error: this.error }
      } finally {
        this.isLoading = false
      }
    }
  }
})