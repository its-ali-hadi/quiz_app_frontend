<template>
  <nav class="bg-white shadow-lg border-b border-gray-200">
    <div class="container mx-auto px-4">
      <div class="flex justify-between items-center h-16">
        <!-- Logo -->
        <div class="flex items-center">
          <router-link to="/" class="flex items-center space-x-2 rtl:space-x-reverse">
            <div class="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <span class="text-white font-bold text-lg">Q</span>
            </div>
            <span class="text-xl font-bold text-gray-900">Quiz App</span>
          </router-link>
        </div>

        <!-- Navigation Links -->
        <div class="hidden md:flex items-center space-x-8 rtl:space-x-reverse">
          <router-link 
            to="/" 
            class="text-gray-700 hover:text-primary-600 transition-colors duration-200"
            active-class="text-primary-600 font-medium"
          >
            الرئيسية
          </router-link>
          
          <router-link 
            v-if="authStore.isAuthenticated"
            to="/quizzes" 
            class="text-gray-700 hover:text-primary-600 transition-colors duration-200"
            active-class="text-primary-600 font-medium"
          >
            الاختبارات
          </router-link>
          
          <router-link 
            v-if="authStore.isAuthenticated"
            to="/dashboard" 
            class="text-gray-700 hover:text-primary-600 transition-colors duration-200"
            active-class="text-primary-600 font-medium"
          >
            لوحة التحكم
          </router-link>
          
          <router-link 
            v-if="authStore.isAdmin"
            to="/admin" 
            class="text-gray-700 hover:text-primary-600 transition-colors duration-200"
            active-class="text-primary-600 font-medium"
          >
            الإدارة
          </router-link>
        </div>

        <!-- User Menu -->
        <div class="flex items-center space-x-4 rtl:space-x-reverse">
          <template v-if="authStore.isAuthenticated">
            <!-- User Dropdown -->
            <div class="relative" ref="dropdownRef">
              <button
                @click="toggleDropdown"
                class="flex items-center space-x-2 rtl:space-x-reverse text-gray-700 hover:text-primary-600 transition-colors duration-200"
              >
                <div class="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                  <span class="text-primary-600 font-medium text-sm">
                    {{ authStore.userName.charAt(0).toUpperCase() }}
                  </span>
                </div>
                <span class="hidden md:block">{{ authStore.userName }}</span>
                <ChevronDownIcon class="w-4 h-4" />
              </button>

              <!-- Dropdown Menu -->
              <div
                v-if="isDropdownOpen"
                class="absolute right-0 rtl:left-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50"
              >
                <router-link
                  to="/profile"
                  class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors duration-200"
                  @click="closeDropdown"
                >
                  الملف الشخصي
                </router-link>
                <button
                  @click="handleLogout"
                  class="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors duration-200"
                >
                  تسجيل الخروج
                </button>
              </div>
            </div>
          </template>

          <template v-else>
            <router-link
              to="/login"
              class="text-gray-700 hover:text-primary-600 transition-colors duration-200"
            >
              تسجيل الدخول
            </router-link>
            <router-link
              to="/register"
              class="btn btn-primary"
            >
              إنشاء حساب
            </router-link>
          </template>

          <!-- Mobile Menu Button -->
          <button
            @click="toggleMobileMenu"
            class="md:hidden p-2 text-gray-700 hover:text-primary-600 transition-colors duration-200"
          >
            <Bars3Icon v-if="!isMobileMenuOpen" class="w-6 h-6" />
            <XMarkIcon v-else class="w-6 h-6" />
          </button>
        </div>
      </div>

      <!-- Mobile Menu -->
      <div v-if="isMobileMenuOpen" class="md:hidden py-4 border-t border-gray-200">
        <div class="flex flex-col space-y-4">
          <router-link 
            to="/" 
            class="text-gray-700 hover:text-primary-600 transition-colors duration-200"
            @click="closeMobileMenu"
          >
            الرئيسية
          </router-link>
          
          <router-link 
            v-if="authStore.isAuthenticated"
            to="/quizzes" 
            class="text-gray-700 hover:text-primary-600 transition-colors duration-200"
            @click="closeMobileMenu"
          >
            الاختبارات
          </router-link>
          
          <router-link 
            v-if="authStore.isAuthenticated"
            to="/dashboard" 
            class="text-gray-700 hover:text-primary-600 transition-colors duration-200"
            @click="closeMobileMenu"
          >
            لوحة التحكم
          </router-link>
          
          <router-link 
            v-if="authStore.isAdmin"
            to="/admin" 
            class="text-gray-700 hover:text-primary-600 transition-colors duration-200"
            @click="closeMobileMenu"
          >
            الإدارة
          </router-link>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { ChevronDownIcon, Bars3Icon, XMarkIcon } from '@heroicons/vue/24/outline'

const router = useRouter()
const authStore = useAuthStore()

const isDropdownOpen = ref(false)
const isMobileMenuOpen = ref(false)
const dropdownRef = ref(null)

const toggleDropdown = () => {
  isDropdownOpen.value = !isDropdownOpen.value
}

const closeDropdown = () => {
  isDropdownOpen.value = false
}

const toggleMobileMenu = () => {
  isMobileMenuOpen.value = !isMobileMenuOpen.value
}

const closeMobileMenu = () => {
  isMobileMenuOpen.value = false
}

const handleLogout = async () => {
  await authStore.logout()
  closeDropdown()
  router.push('/')
}

// Close dropdown when clicking outside
const handleClickOutside = (event) => {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target)) {
    closeDropdown()
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>
