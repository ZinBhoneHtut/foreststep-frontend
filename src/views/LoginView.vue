<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth.js'
import { useI18n } from 'vue-i18n'

const router = useRouter()
const authStore = useAuthStore()
const { t, locale } = useI18n()
const formRef = ref(null)

const form = reactive({
  username: '',
  password: '',
})

const rules = {
  required: (v) => !!v || t('common.required'),
}

const handleLogin = async () => {
  const { valid } = await formRef.value.validate()
  if (!valid) return

  const success = await authStore.login(form)
  if (success) {
    router.push('/')
  }
}

const languages = [
  { code: 'en', label: 'English' },
  { code: 'my', label: 'မြန်မာ' },
]

const changeLanguage = (code) => {
  locale.value = code
  localStorage.setItem('locale', code)
}
</script>

<template>
  <div class="login-wrapper">
    <!-- Language Switcher (top-right of entire login) -->
    <div class="login-lang-switcher">
      <v-menu location="bottom">
        <template v-slot:activator="{ props }">
          <v-btn
            v-bind="props"
            variant="text"
            color="white"
            size="small"
            class="text-none"
            prepend-icon="mdi-translate"
          >
            {{ languages.find(l => l.code === locale)?.label || 'English' }}
          </v-btn>
        </template>
        <v-list density="compact">
          <v-list-item
            v-for="lang in languages"
            :key="lang.code"
            :active="locale === lang.code"
            @click="changeLanguage(lang.code)"
          >
            <v-list-item-title>{{ lang.label }}</v-list-item-title>
          </v-list-item>
        </v-list>
      </v-menu>
    </div>

    <!-- Desktop: side-by-side -->
    <div class="login-desktop d-none d-md-flex">
      <!-- Left branding panel -->
      <div class="brand-panel">
        <div class="brand-overlay" />
        <div class="brand-content">
          <!-- Nature illustration -->
          <div class="scene-wrapper">
            <div class="scene">
              <div class="sun" />
              <div class="cloud cloud-1" />
              <div class="cloud cloud-2" />
              <div class="cloud cloud-3" />
              <div class="mountain mountain-1" />
              <div class="mountain mountain-2" />
              <div class="mountain mountain-3" />
              <div class="tree tree-1">
                <div class="foliage" />
                <div class="trunk" />
              </div>
              <div class="tree tree-2">
                <div class="foliage" />
                <div class="trunk" />
              </div>
              <div class="tree tree-3">
                <div class="foliage" />
                <div class="trunk" />
              </div>
              <div class="bird bird-1" />
              <div class="bird bird-2" />
              <div class="ground" />
            </div>
          </div>

          <h2 class="brand-title">{{ $t('login.welcome') }}</h2>
          <p class="brand-subtitle">
            {{ $t('login.subtitle') }}
          </p>
        </div>
      </div>

      <!-- Right login panel -->
      <div class="form-panel">
        <v-card class="login-card" elevation="8" max-width="420" width="100%">
          <!-- Header -->
          <div class="text-center mb-6">
            <div class="logo-ring mb-4">
              <v-avatar color="primary" size="72">
                <v-icon icon="mdi-pine-tree" size="40" color="white" />
              </v-avatar>
            </div>
            <h1 class="text-h5 font-weight-bold text-primary mb-1">{{ $t('app.name') }}</h1>
            <p class="text-body-2 text-medium-emphasis">{{ $t('login.signInTitle') }}</p>
          </div>

          <!-- Form -->
          <v-form ref="formRef" @submit.prevent="handleLogin">
            <v-text-field
              v-model="form.username"
              :label="$t('login.username')"
              :placeholder="$t('login.username')"
              prepend-inner-icon="mdi-account-outline"
              variant="outlined"
              density="compact"
              :rules="[rules.required]"
              required
              hide-details="auto"
              color="primary"
            />

            <v-text-field
              v-model="form.password"
              :label="$t('login.password')"
              :placeholder="$t('login.password')"
              prepend-inner-icon="mdi-lock-outline"
              variant="outlined"
              density="compact"
              type="password"
              :rules="[rules.required]"
              required
              hide-details="auto"
              color="primary"
              class="mt-3"
            />

            <v-alert
              v-if="authStore.error"
              type="error"
              variant="tonal"
              density="compact"
              class="mb-4 mt-3"
              closable
              rounded="lg"
              @click:close="authStore.error = null"
            >
              <div class="text-caption font-weight-medium">{{ authStore.error }}</div>
            </v-alert>

            <v-btn
              type="submit"
              color="primary"
              size="large"
              block
              :loading="authStore.loading"
              :disabled="authStore.loading"
              elevation="2"
              class="mt-4 text-body-1 font-weight-bold"
            >
              <v-icon v-if="!authStore.loading" icon="mdi-login" start class="mr-1" />
              {{ $t('login.signIn') }}
            </v-btn>
          </v-form>

          <v-divider class="my-6"></v-divider>

          <div class="text-center">
            <p class="text-caption text-medium-emphasis">
              {{ $t('login.defaultCredentials') }}
            </p>
          </div>
        </v-card>
      </div>
    </div>

    <!-- Mobile: stacked -->
    <div class="login-mobile d-md-none">
      <!-- Mobile brand banner -->
      <div class="mobile-brand">
        <div class="mobile-brand-bg" />
        <div class="mobile-brand-content">
          <div class="mobile-scene">
            <div class="sun" />
            <div class="cloud cloud-1" />
            <div class="cloud cloud-2" />
            <div class="mountain mountain-1" />
            <div class="mountain mountain-2" />
            <div class="tree tree-1">
              <div class="foliage" />
              <div class="trunk" />
            </div>
            <div class="tree tree-2">
              <div class="foliage" />
              <div class="trunk" />
            </div>
            <div class="ground" />
          </div>
          <h2 class="text-h6 font-weight-bold text-white">{{ $t('app.name') }}</h2>
          <p class="text-caption text-white text-opacity-80">{{ $t('login.signInTitle') }}</p>
        </div>
      </div>

      <!-- Mobile form -->
      <div class="mobile-form px-4 py-6">
        <v-card class="login-card" elevation="4" width="100%">
          <div class="text-center mb-5">
            <p class="text-body-2 text-medium-emphasis">{{ $t('login.signInTitle') }}</p>
          </div>

          <v-form ref="formRef" @submit.prevent="handleLogin">
            <v-text-field
              v-model="form.username"
              :label="$t('login.username')"
              :placeholder="$t('login.username')"
              prepend-inner-icon="mdi-account-outline"
              variant="outlined"
              density="compact"
              :rules="[rules.required]"
              required
              hide-details="auto"
              color="primary"
            />

            <v-text-field
              v-model="form.password"
              :label="$t('login.password')"
              :placeholder="$t('login.password')"
              prepend-inner-icon="mdi-lock-outline"
              variant="outlined"
              density="compact"
              type="password"
              :rules="[rules.required]"
              required
              hide-details="auto"
              color="primary"
              class="mt-3"
            />

            <v-alert
              v-if="authStore.error"
              type="error"
              variant="tonal"
              density="compact"
              class="mb-4 mt-3"
              closable
              rounded="lg"
              @click:close="authStore.error = null"
            >
              <div class="text-caption font-weight-medium">{{ authStore.error }}</div>
            </v-alert>

            <v-btn
              type="submit"
              color="primary"
              size="large"
              block
              :loading="authStore.loading"
              :disabled="authStore.loading"
              elevation="2"
              class="mt-4 text-body-1 font-weight-bold"
            >
              <v-icon v-if="!authStore.loading" icon="mdi-login" start class="mr-1" />
              {{ $t('login.signIn') }}
            </v-btn>
          </v-form>

          <v-divider class="my-5"></v-divider>

          <div class="text-center">
            <p class="text-caption text-medium-emphasis">
              {{ $t('login.defaultCredentials') }}
            </p>
          </div>
        </v-card>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-wrapper {
  min-height: 100vh;
  height: 100vh;
  overflow: hidden;
  position: relative;
}

.login-lang-switcher {
  position: absolute;
  top: 16px;
  right: 16px;
  z-index: 50;
}

.login-desktop {
  height: 100%;
  width: 100%;
}

/* Brand panel (left half) */
.brand-panel {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #1B5E20;
  position: relative;
  overflow: hidden;
  padding: 48px;
}

.brand-overlay {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 20% 80%, rgba(76, 175, 80, 0.2) 0%, transparent 50%),
    radial-gradient(circle at 80% 20%, rgba(129, 199, 132, 0.15) 0%, transparent 50%),
    radial-gradient(circle at 50% 50%, rgba(46, 125, 50, 0.3) 0%, transparent 70%);
}

.brand-content {
  position: relative;
  z-index: 1;
  text-align: center;
  max-width: 480px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.brand-title {
  font-size: 2.25rem;
  font-weight: 700;
  color: white;
  margin: 0 0 12px;
  line-height: 1.2;
}

.brand-subtitle {
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.85);
  margin: 0 0 32px;
  line-height: 1.6;
}

/* Form panel (right half) */
.form-panel {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #F1F8E9;
  padding: 32px;
}

.login-card {
  border-radius: 24px;
  padding: 40px 36px;
}

.logo-ring {
  display: inline-flex;
  padding: 4px;
  border-radius: 50%;
  border: 2px solid rgba(46, 125, 50, 0.15);
}

/* Nature scene (Desktop) */
.scene-wrapper {
  margin-bottom: 32px;
}

.scene {
  width: 300px;
  height: 220px;
  position: relative;
  margin: 0 auto;
  border-radius: 20px;
  background: #2E7D32;
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
}

.sun {
  position: absolute;
  top: 20px;
  right: 36px;
  width: 42px;
  height: 42px;
  background: #FFEE58;
  border-radius: 50%;
  box-shadow: 0 0 30px rgba(255, 238, 88, 0.4);
}

.cloud {
  position: absolute;
  background: rgba(255, 255, 255, 0.18);
  border-radius: 50px;
  height: 16px;
}

.cloud-1 {
  width: 72px;
  top: 28px;
  left: 36px;
}

.cloud-2 {
  width: 52px;
  top: 44px;
  left: 90px;
}

.cloud-3 {
  width: 60px;
  top: 22px;
  left: 140px;
}

.mountain {
  position: absolute;
  bottom: 48px;
  background: #388E3C;
  border-radius: 50% 50% 0 0;
}

.mountain-1 {
  width: 100px;
  height: 80px;
  left: 16px;
}

.mountain-2 {
  width: 130px;
  height: 110px;
  left: 70px;
}

.mountain-3 {
  width: 90px;
  height: 70px;
  right: 16px;
}

.tree {
  position: absolute;
  bottom: 48px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.trunk {
  width: 7px;
  height: 24px;
  background: #8D6E63;
  border-radius: 4px;
}

.foliage {
  width: 32px;
  height: 32px;
  background: #66BB6A;
  border-radius: 50% 50% 50% 50%;
  margin-bottom: -6px;
}

.tree-1 { left: 50px; }
.tree-2 { left: 130px; transform: scale(1.15); }
.tree-3 { right: 50px; transform: scale(0.85); }

.bird {
  position: absolute;
  width: 12px;
  height: 3px;
  border-top: 2px solid rgba(255, 255, 255, 0.4);
  border-radius: 50% 50% 0 0;
}

.bird-1 {
  top: 50px;
  left: 100px;
}

.bird-2 {
  top: 40px;
  left: 120px;
  width: 10px;
}

.ground {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 48px;
  background: #43A047;
  border-radius: 50% 50% 0 0 / 16px 16px 0 0;
}

/* Mobile Layout */
.login-mobile {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: #F1F8E9;
}

.mobile-brand {
  position: relative;
  min-height: 240px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #1B5E20;
  overflow: hidden;
  flex-shrink: 0;
}

.mobile-brand-bg {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 30% 70%, rgba(76, 175, 80, 0.2) 0%, transparent 50%),
    radial-gradient(circle at 70% 30%, rgba(129, 199, 132, 0.15) 0%, transparent 50%);
}

.mobile-brand-content {
  position: relative;
  z-index: 1;
  text-align: center;
  padding: 24px;
}

.mobile-scene {
  width: 200px;
  height: 140px;
  position: relative;
  margin: 0 auto 16px;
  border-radius: 16px;
  background: #2E7D32;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.mobile-scene .sun {
  width: 28px;
  height: 28px;
  top: 14px;
  right: 24px;
}

.mobile-scene .cloud {
  height: 10px;
}

.mobile-scene .cloud-1 {
  width: 44px;
  top: 18px;
  left: 24px;
}

.mobile-scene .cloud-2 {
  width: 34px;
  top: 30px;
  left: 66px;
}

.mobile-scene .mountain {
  bottom: 32px;
}

.mobile-scene .mountain-1 {
  width: 60px;
  height: 48px;
  left: 12px;
}

.mobile-scene .mountain-2 {
  width: 80px;
  height: 64px;
  left: 50px;
}

.mobile-scene .tree {
  bottom: 32px;
}

.mobile-scene .trunk {
  width: 5px;
  height: 16px;
}

.mobile-scene .foliage {
  width: 20px;
  height: 20px;
  margin-bottom: -4px;
}

.mobile-scene .tree-1 { left: 32px; }
.mobile-scene .tree-2 { right: 32px; transform: scale(0.9); }

.mobile-scene .ground {
  height: 32px;
  border-radius: 50% 50% 0 0 / 10px 10px 0 0;
}

.mobile-form {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding-bottom: 32px;
}

/* Responsive */
@media (max-width: 1264px) {
  .brand-panel {
    padding: 32px;
  }
  .brand-title {
    font-size: 1.75rem;
  }
  .scene {
    width: 240px;
    height: 180px;
  }
}

@media (max-width: 959px) {
  .login-wrapper {
    height: auto;
    overflow: auto;
  }
}
</style>
