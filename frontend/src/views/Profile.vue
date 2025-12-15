<template>
  <div class="min-h-screen">
    <!-- Header -->
    <div class="bg-white shadow-sm border-b border-gray-200">
      <div class="container mx-auto px-4 py-6">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-3xl font-bold text-gray-900">الملف الشخصي</h1>
            <p class="mt-2 text-gray-600">إدارة معلوماتك الشخصية وإعدادات الحساب</p>
          </div>
        </div>
      </div>
    </div>

    <div class="container mx-auto px-4 py-8">
      <div class="max-w-4xl mx-auto">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <!-- Profile Info -->
          <div class="lg:col-span-1">
            <div class="card p-6 text-center">
              <div class="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span class="text-3xl font-bold text-primary-600">
                  {{ authStore.userName.charAt(0).toUpperCase() }}
                </span>
              </div>
              <h2 class="text-xl font-semibold text-gray-900 mb-1">{{ authStore.userName }}</h2>
              <p class="text-gray-600 mb-4">{{ authStore.userEmail }}</p>
              <div class="flex items-center justify-center space-x-2 rtl:space-x-reverse">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                  {{ authStore.isAdmin ? 'مشرف' : 'مستخدم' }}
                </span>
              </div>
            </div>

            <!-- Quick Stats -->
            <div class="card p-6 mt-6">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">إحصائيات سريعة</h3>
              <div class="space-y-4">
                <div class="flex justify-between">
                  <span class="text-gray-600">اختبارات مكتملة</span>
                  <span class="font-medium">{{ userStats.completedQuizzes }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600">متوسط النقاط</span>
                  <span class="font-medium">{{ userStats.averageScore }}%</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600">أفضل نتيجة</span>
                  <span class="font-medium text-success-600">{{ userStats.bestScore }}%</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600">تاريخ الانضمام</span>
                  <span class="font-medium">{{ formatDate(userStats.joinDate) }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Profile Settings -->
          <div class="lg:col-span-2">
            <div class="space-y-6">
              <!-- Personal Information -->
              <div class="card p-6">
                <h3 class="text-lg font-semibold text-gray-900 mb-6">المعلومات الشخصية</h3>
                <form @submit.prevent="updateProfile" class="space-y-4">
                  <div>
                    <label for="name" class="block text-sm font-medium text-gray-700 mb-1">
                      الاسم الكامل
                    </label>
                    <input
                      id="name"
                      v-model="profileForm.name"
                      type="text"
                      class="input"
                      :class="{ 'border-red-500': errors.name }"
                    />
                    <p v-if="errors.name" class="mt-1 text-sm text-red-600">{{ errors.name }}</p>
                  </div>

                  <div>
                    <label for="email" class="block text-sm font-medium text-gray-700 mb-1">
                      البريد الإلكتروني
                    </label>
                    <input
                      id="email"
                      v-model="profileForm.email"
                      type="email"
                      class="input"
                      :class="{ 'border-red-500': errors.email }"
                    />
                    <p v-if="errors.email" class="mt-1 text-sm text-red-600">{{ errors.email }}</p>
                  </div>

                  <div>
                    <label for="phone" class="block text-sm font-medium text-gray-700 mb-1">
                      رقم الهاتف
                    </label>
                    <input
                      id="phone"
                      v-model="profileForm.phone"
                      type="tel"
                      class="input"
                      placeholder="+966 50 123 4567"
                    />
                  </div>

                  <div>
                    <label for="bio" class="block text-sm font-medium text-gray-700 mb-1">
                      نبذة شخصية
                    </label>
                    <textarea
                      id="bio"
                      v-model="profileForm.bio"
                      rows="3"
                      class="input"
                      placeholder="اكتب نبذة مختصرة عن نفسك..."
                    ></textarea>
                  </div>

                  <div class="flex justify-end">
                    <button
                      type="submit"
                      :disabled="isUpdating"
                      class="btn btn-primary"
                    >
                      {{ isUpdating ? 'جاري الحفظ...' : 'حفظ التغييرات' }}
                    </button>
                  </div>
                </form>
              </div>

              <!-- Change Password -->
              <div class="card p-6">
                <h3 class="text-lg font-semibold text-gray-900 mb-6">تغيير كلمة المرور</h3>
                <form @submit.prevent="changePassword" class="space-y-4">
                  <div>
                    <label for="currentPassword" class="block text-sm font-medium text-gray-700 mb-1">
                      كلمة المرور الحالية
                    </label>
                    <div class="relative">
                      <input
                        id="currentPassword"
                        v-model="passwordForm.currentPassword"
                        :type="showCurrentPassword ? 'text' : 'password'"
                        class="input pr-10"
                        :class="{ 'border-red-500': errors.currentPassword }"
                      />
                      <button
                        type="button"
                        @click="showCurrentPassword = !showCurrentPassword"
                        class="absolute inset-y-0 right-0 pr-3 flex items-center"
                      >
                        <EyeIcon v-if="!showCurrentPassword" class="h-5 w-5 text-gray-400" />
                        <EyeSlashIcon v-else class="h-5 w-5 text-gray-400" />
                      </button>
                    </div>
                    <p v-if="errors.currentPassword" class="mt-1 text-sm text-red-600">{{ errors.currentPassword }}</p>
                  </div>

                  <div>
                    <label for="newPassword" class="block text-sm font-medium text-gray-700 mb-1">
                      كلمة المرور الجديدة
                    </label>
                    <div class="relative">
                      <input
                        id="newPassword"
                        v-model="passwordForm.newPassword"
                        :type="showNewPassword ? 'text' : 'password'"
                        class="input pr-10"
                        :class="{ 'border-red-500': errors.newPassword }"
                      />
                      <button
                        type="button"
                        @click="showNewPassword = !showNewPassword"
                        class="absolute inset-y-0 right-0 pr-3 flex items-center"
                      >
                        <EyeIcon v-if="!showNewPassword" class="h-5 w-5 text-gray-400" />
                        <EyeSlashIcon v-else class="h-5 w-5 text-gray-400" />
                      </button>
                    </div>
                    <p v-if="errors.newPassword" class="mt-1 text-sm text-red-600">{{ errors.newPassword }}</p>
                  </div>

                  <div>
                    <label for="confirmNewPassword" class="block text-sm font-medium text-gray-700 mb-1">
                      تأكيد كلمة المرور الجديدة
                    </label>
                    <div class="relative">
                      <input
                        id="confirmNewPassword"
                        v-model="passwordForm.confirmNewPassword"
                        :type="showConfirmNewPassword ? 'text' : 'password'"
                        class="input pr-10"
                        :class="{ 'border-red-500': errors.confirmNewPassword }"
                      />
                      <button
                        type="button"
                        @click="showConfirmNewPassword = !showConfirmNewPassword"
                        class="absolute inset-y-0 right-0 pr-3 flex items-center"
                      >
                        <EyeIcon v-if="!showConfirmNewPassword" class="h-5 w-5 text-gray-400" />
                        <EyeSlashIcon v-else class="h-5 w-5 text-gray-400" />
                      </button>
                    </div>
                    <p v-if="errors.confirmNewPassword" class="mt-1 text-sm text-red-600">{{ errors.confirmNewPassword }}</p>
                  </div>

                  <div class="flex justify-end">
                    <button
                      type="submit"
                      :disabled="isChangingPassword"
                      class="btn btn-primary"
                    >
                      {{ isChangingPassword ? 'جاري التغيير...' : 'تغيير كلمة المرور' }}
                    </button>
                  </div>
                </form>
              </div>

              <!-- Account Settings -->
              <div class="card p-6">
                <h3 class="text-lg font-semibold text-gray-900 mb-6">إعدادات الحساب</h3>
                <div class="space-y-4">
                  <div class="flex items-center justify-between">
                    <div>
                      <h4 class="text-sm font-medium text-gray-900">الإشعارات البريدية</h4>
                      <p class="text-sm text-gray-600">تلقي إشعارات حول النتائج والاختبارات الجديدة</p>
                    </div>
                    <label class="relative inline-flex items-center cursor-pointer">
                      <input
                        v-model="settings.emailNotifications"
                        type="checkbox"
                        class="sr-only peer"
                      />
                      <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                    </label>
                  </div>

                  <div class="flex items-center justify-between">
                    <div>
                      <h4 class="text-sm font-medium text-gray-900">الوضع المظلم</h4>
                      <p class="text-sm text-gray-600">استخدام الوضع المظلم للواجهة</p>
                    </div>
                    <label class="relative inline-flex items-center cursor-pointer">
                      <input
                        v-model="settings.darkMode"
                        type="checkbox"
                        class="sr-only peer"
                      />
                      <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                    </label>
                  </div>

                  <div class="flex items-center justify-between">
                    <div>
                      <h4 class="text-sm font-medium text-gray-900">لغة الواجهة</h4>
                      <p class="text-sm text-gray-600">اختر لغة عرض الواجهة</p>
                    </div>
                    <select v-model="settings.language" class="input w-auto">
                      <option value="ar">العربية</option>
                      <option value="en">English</option>
                    </select>
                  </div>
                </div>
              </div>

              <!-- Danger Zone -->
              <div class="card p-6 border-red-200">
                <h3 class="text-lg font-semibold text-red-900 mb-4">منطقة الخطر</h3>
                <div class="space-y-4">
                  <div class="flex items-center justify-between">
                    <div>
                      <h4 class="text-sm font-medium text-gray-900">حذف الحساب</h4>
                      <p class="text-sm text-gray-600">حذف حسابك نهائياً وجميع البيانات المرتبطة به</p>
                    </div>
                    <button
                      @click="showDeleteModal = true"
                      class="btn btn-danger"
                    >
                      حذف الحساب
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Delete Account Modal -->
    <div v-if="showDeleteModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <h3 class="text-lg font-semibold text-red-900 mb-4">تأكيد حذف الحساب</h3>
        <p class="text-gray-600 mb-6">
          هذا الإجراء لا يمكن التراجع عنه. سيتم حذف حسابك وجميع البيانات المرتبطة به نهائياً.
        </p>
        <div class="flex space-x-4 rtl:space-x-reverse">
          <button
            @click="showDeleteModal = false"
            class="btn btn-secondary flex-1"
          >
            إلغاء
          </button>
          <button
            @click="deleteAccount"
            class="btn btn-danger flex-1"
          >
            حذف نهائياً
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { EyeIcon, EyeSlashIcon } from '@heroicons/vue/24/outline'

const router = useRouter()
const authStore = useAuthStore()

const isUpdating = ref(false)
const isChangingPassword = ref(false)
const showDeleteModal = ref(false)
const showCurrentPassword = ref(false)
const showNewPassword = ref(false)
const showConfirmNewPassword = ref(false)

const profileForm = reactive({
  name: '',
  email: '',
  phone: '',
  bio: ''
})

const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmNewPassword: ''
})

const settings = reactive({
  emailNotifications: true,
  darkMode: false,
  language: 'ar'
})

const errors = ref({})

const userStats = ref({
  completedQuizzes: 0,
  averageScore: 0,
  bestScore: 0,
  joinDate: new Date().toISOString()
})

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('ar-SA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

const validateProfileForm = () => {
  errors.value = {}
  
  if (!profileForm.name.trim()) {
    errors.value.name = 'الاسم مطلوب'
  }
  
  if (!profileForm.email) {
    errors.value.email = 'البريد الإلكتروني مطلوب'
  } else if (!/\S+@\S+\.\S+/.test(profileForm.email)) {
    errors.value.email = 'البريد الإلكتروني غير صحيح'
  }
  
  return Object.keys(errors.value).length === 0
}

const validatePasswordForm = () => {
  errors.value = {}
  
  if (!passwordForm.currentPassword) {
    errors.value.currentPassword = 'كلمة المرور الحالية مطلوبة'
  }
  
  if (!passwordForm.newPassword) {
    errors.value.newPassword = 'كلمة المرور الجديدة مطلوبة'
  } else if (passwordForm.newPassword.length < 6) {
    errors.value.newPassword = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل'
  }
  
  if (!passwordForm.confirmNewPassword) {
    errors.value.confirmNewPassword = 'تأكيد كلمة المرور مطلوب'
  } else if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
    errors.value.confirmNewPassword = 'كلمة المرور غير متطابقة'
  }
  
  return Object.keys(errors.value).length === 0
}

const updateProfile = async () => {
  if (!validateProfileForm()) return
  
  isUpdating.value = true
  try {
    // Here you would make an API call to update the profile
    // await authStore.updateProfile(profileForm)
    console.log('Profile updated:', profileForm)
  } catch (error) {
    console.error('Error updating profile:', error)
  } finally {
    isUpdating.value = false
  }
}

const changePassword = async () => {
  if (!validatePasswordForm()) return
  
  isChangingPassword.value = true
  try {
    // Here you would make an API call to change the password
    // await authStore.changePassword(passwordForm)
    console.log('Password changed')
    
    // Reset form
    passwordForm.currentPassword = ''
    passwordForm.newPassword = ''
    passwordForm.confirmNewPassword = ''
  } catch (error) {
    console.error('Error changing password:', error)
  } finally {
    isChangingPassword.value = false
  }
}

const deleteAccount = async () => {
  try {
    // Here you would make an API call to delete the account
    // await authStore.deleteAccount()
    await authStore.logout()
    router.push('/')
  } catch (error) {
    console.error('Error deleting account:', error)
  }
}

onMounted(() => {
  // Initialize form with current user data
  profileForm.name = authStore.userName
  profileForm.email = authStore.userEmail
  
  // Load user stats (this would come from an API call)
  userStats.value = {
    completedQuizzes: 12,
    averageScore: 78,
    bestScore: 95,
    joinDate: '2024-01-15'
  }
})
</script>
