<template>
  <div class="min-h-screen">
    <!-- Hero Section -->
    <section class="bg-gradient-to-br from-primary-600 to-primary-800 text-white py-20">
      <div class="container mx-auto px-4 text-center">
        <h1 class="text-5xl md:text-6xl font-bold mb-6">
          اختبر معرفتك
        </h1>
        <p class="text-xl md:text-2xl mb-8 text-primary-100">
          منصة تعليمية متطورة لتقديم الاختبارات التفاعلية مع تحليل شامل للأداء
        </p>
        <div class="flex flex-col sm:flex-row gap-4 justify-center">
          <router-link
            v-if="!authStore.isAuthenticated"
            to="/register"
            class="btn bg-white text-primary-600 hover:bg-gray-100 px-8 py-3 text-lg font-semibold"
          >
            ابدأ الآن
          </router-link>
          <router-link
            v-else
            to="/quizzes"
            class="btn bg-white text-primary-600 hover:bg-gray-100 px-8 py-3 text-lg font-semibold"
          >
            تصفح الاختبارات
          </router-link>
          <router-link
            to="/quizzes"
            class="btn border-2 border-white text-white hover:bg-white hover:text-primary-600 px-8 py-3 text-lg font-semibold"
          >
            استكشف الاختبارات
          </router-link>
        </div>
      </div>
    </section>

    <!-- Features Section -->
    <section class="py-20 bg-white">
      <div class="container mx-auto px-4">
        <div class="text-center mb-16">
          <h2 class="text-4xl font-bold text-gray-900 mb-4">
            لماذا تختار منصتنا؟
          </h2>
          <p class="text-xl text-gray-600 max-w-3xl mx-auto">
            نوفر تجربة تعليمية فريدة مع أدوات متطورة لتحليل الأداء وتتبع التقدم
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div class="text-center p-6">
            <div class="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg class="w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
            </div>
            <h3 class="text-xl font-semibold text-gray-900 mb-2">اختبارات تفاعلية</h3>
            <p class="text-gray-600">
              اختبارات متعددة الخيارات مع مؤقت اختياري وتصميم جذاب
            </p>
          </div>

          <div class="text-center p-6">
            <div class="w-16 h-16 bg-success-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg class="w-8 h-8 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
              </svg>
            </div>
            <h3 class="text-xl font-semibold text-gray-900 mb-2">تحليل الأداء</h3>
            <p class="text-gray-600">
              رسوم بيانية تفصيلية لتحليل النتائج وتتبع التقدم
            </p>
          </div>

          <div class="text-center p-6">
            <div class="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg class="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4"/>
              </svg>
            </div>
            <h3 class="text-xl font-semibold text-gray-900 mb-2">إدارة شاملة</h3>
            <p class="text-gray-600">
              لوحة تحكم متقدمة لإنشاء وإدارة الاختبارات والأسئلة
            </p>
          </div>

          <div class="text-center p-6">
            <div class="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg class="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
              </svg>
            </div>
            <h3 class="text-xl font-semibold text-gray-900 mb-2">سرعة الأداء</h3>
            <p class="text-gray-600">
              واجهة سريعة ومتجاوبة تعمل بسلاسة على جميع الأجهزة
            </p>
          </div>

          <div class="text-center p-6">
            <div class="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg class="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
              </svg>
            </div>
            <h3 class="text-xl font-semibold text-gray-900 mb-2">أمان عالي</h3>
            <p class="text-gray-600">
              حماية بياناتك مع نظام مصادقة آمن وتشفير متقدم
            </p>
          </div>

          <div class="text-center p-6">
            <div class="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg class="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
            </div>
            <h3 class="text-xl font-semibold text-gray-900 mb-2">متعدد اللغات</h3>
            <p class="text-gray-600">
              دعم كامل للغة العربية والإنجليزية مع واجهة متجاوبة
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Stats Section -->
    <section class="py-20 bg-gray-50">
      <div class="container mx-auto px-4">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
          <div>
            <div class="text-4xl font-bold text-primary-600 mb-2">1000+</div>
            <div class="text-gray-600">مستخدم نشط</div>
          </div>
          <div>
            <div class="text-4xl font-bold text-success-600 mb-2">500+</div>
            <div class="text-gray-600">اختبار متاح</div>
          </div>
          <div>
            <div class="text-4xl font-bold text-purple-600 mb-2">10K+</div>
            <div class="text-gray-600">اختبار مكتمل</div>
          </div>
          <div>
            <div class="text-4xl font-bold text-yellow-600 mb-2">95%</div>
            <div class="text-gray-600">معدل الرضا</div>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="py-20 bg-primary-600 text-white">
      <div class="container mx-auto px-4 text-center">
        <h2 class="text-4xl font-bold mb-4">
          جاهز لبدء رحلتك التعليمية؟
        </h2>
        <p class="text-xl mb-8 text-primary-100">
          انضم إلى آلاف المستخدمين الذين يطورون مهاراتهم يومياً
        </p>
        <router-link
          v-if="!authStore.isAuthenticated"
          to="/register"
          class="btn bg-white text-primary-600 hover:bg-gray-100 px-8 py-3 text-lg font-semibold"
        >
          ابدأ مجاناً
        </router-link>
        <router-link
          v-else
          to="/quizzes"
          class="btn bg-white text-primary-600 hover:bg-gray-100 px-8 py-3 text-lg font-semibold"
        >
          تصفح الاختبارات
        </router-link>
      </div>
    </section>
  </div>
</template>

<script setup>
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
</script>
