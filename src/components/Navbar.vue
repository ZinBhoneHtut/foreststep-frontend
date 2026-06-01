<template>
  <header class="navbar">
    <div class="navbar-left">
      <h2 class="page-title">{{ pageTitle }}</h2>
    </div>
    <div class="navbar-right">
      <!-- Language Switcher -->
      <v-menu location="bottom" offset-y>
        <template v-slot:activator="{ props }">
          <v-btn
            v-bind="props"
            variant="text"
            size="small"
            class="text-none lang-btn mr-2"
            prepend-icon="mdi-translate"
            color="primary"
          >
            {{ currentLangLabel }}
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
      <div class="date-display">{{ currentDate }}</div>
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'

const route = useRoute()
const { t, locale } = useI18n()

const languages = [
  { code: 'en', label: 'English' },
  { code: 'my', label: 'မြန်မာ' },
]

const currentLangLabel = computed(() => {
  const lang = languages.find(l => l.code === locale.value)
  return lang ? lang.label : 'English'
})

const changeLanguage = (code) => {
  locale.value = code
  localStorage.setItem('locale', code)
}

const pageTitle = computed(() => {
  const titles = {
    'Home': t('dashboard.welcomeBack'),
    'TreeList': t('treesPage.title'),
    'TreeNew': t('treesPage.newTree'),
    'TreeEdit': t('treesPage.editTree'),
    'SpeciesList': t('speciesPage.title'),
    'SpeciesNew': t('speciesPage.newSpecies'),
    'SpeciesEdit': t('speciesPage.editSpecies'),
    'UserList': t('usersPage.title'),
    'UserNew': t('usersPage.newUser'),
    'UserEdit': t('usersPage.editUser'),
    'RoleList': t('rolesPage.title'),
    'RoleNew': t('rolesPage.newRole'),
    'RoleEdit': t('rolesPage.editRole'),
  }
  return titles[route.name] || t('app.name')
})

const currentDate = computed(() => {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
})
</script>

<style scoped>
.navbar {
  height: 64px;
  background: white;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  position: sticky;
  top: 0;
  z-index: 10;
}
.page-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: #064e3b;
  margin: 0;
}
.navbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
}
.lang-btn {
  font-weight: 500;
  letter-spacing: normal;
}
.date-display {
  font-size: 0.875rem;
  color: #6b7280;
}
</style>
