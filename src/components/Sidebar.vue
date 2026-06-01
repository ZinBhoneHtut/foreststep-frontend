<template>
  <aside class="sidebar">
    <div class="sidebar-brand">
      <div class="brand-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 2L2 7l10 5 10-5-10-5z"/>
          <path d="M2 17l10 5 10-5"/>
          <path d="M2 12l10 5 10-5"/>
        </svg>
      </div>
      <h1 class="brand-title">{{ $t('app.name') }}</h1>
    </div>
    <nav class="sidebar-nav">
      <router-link to="/" class="nav-link" :class="{ active: $route.path === '/' }">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
          <polyline points="9 22 9 12 15 12 15 22"/>
        </svg>
        <span>{{ $t('nav.home') }}</span>
      </router-link>
      <router-link to="/trees" class="nav-link" :class="{ active: $route.path.startsWith('/trees') }">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 22v-8"/>
          <path d="M12 14c-3 0-6-2-6-5s3-5 6-5 6 2 6 5-3 5-6 5z"/>
          <path d="M12 4c0-2 2-2 2-4"/>
          <path d="M12 4c0-2-2-2-2-4"/>
        </svg>
        <span>{{ $t('nav.trees') }}</span>
      </router-link>
      <router-link to="/species" class="nav-link" :class="{ active: $route.path.startsWith('/species') }">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <path d="M12 2a10 10 0 00-6.5 17.5L12 12l6.5 7.5A10 10 0 0012 2z"/>
        </svg>
        <span>{{ $t('nav.species') }}</span>
      </router-link>
      <router-link to="/users" class="nav-link" :class="{ active: $route.path.startsWith('/users') }">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
          <circle cx="9" cy="7" r="4"/>
          <path d="M23 21v-2a4 4 0 00-3-3.87"/>
          <path d="M16 3.13a4 4 0 010 7.75"/>
        </svg>
        <span>{{ $t('nav.users') }}</span>
      </router-link>
      <router-link to="/roles" class="nav-link" :class="{ active: $route.path.startsWith('/roles') }">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
        </svg>
        <span>{{ $t('nav.roles') }}</span>
      </router-link>
    </nav>
    <div class="sidebar-footer">
      <div class="user-info">
        <div class="user-avatar">{{ initials }}</div>
        <div class="user-details">
          <p class="user-name">{{ authStore.fullName }}</p>
          <p class="user-role">{{ authStore.isAdmin ? 'Administrator' : 'User' }}</p>
        </div>
      </div>
      <button class="logout-btn" @click="handleLogout">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
          <polyline points="16 17 21 12 16 7"/>
          <line x1="21" y1="12" x2="9" y2="12"/>
        </svg>
        {{ $t('nav.logout') }}
      </button>
    </div>
  </aside>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth.js'

const router = useRouter()
const authStore = useAuthStore()

const initials = computed(() => {
  const name = authStore.fullName || authStore.username || 'U'
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
})

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.sidebar {
  width: 260px;
  background: #064e3b;
  color: white;
  display: flex;
  flex-direction: column;
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  z-index: 100;
}
.sidebar-brand {
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 12px;
  border-bottom: 1px solid rgba(255,255,255,0.1);
}
.brand-icon {
  width: 36px;
  height: 36px;
  background: #22c55e;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}
.brand-icon svg {
  width: 20px;
  height: 20px;
}
.brand-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: white;
  margin: 0;
}
.sidebar-nav {
  flex: 1;
  padding: 16px 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.nav-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 8px;
  color: rgba(255,255,255,0.8);
  text-decoration: none;
  font-weight: 500;
  transition: all 0.2s;
}
.nav-link:hover {
  background: rgba(255,255,255,0.1);
  color: white;
}
.nav-link.active {
  background: #22c55e;
  color: white;
}
.nav-link svg {
  width: 20px;
  height: 20px;
}
.sidebar-footer {
  padding: 16px;
  border-top: 1px solid rgba(255,255,255,0.1);
}
.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}
.user-avatar {
  width: 36px;
  height: 36px;
  background: #22c55e;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.85rem;
  font-weight: 600;
}
.user-name {
  font-size: 0.875rem;
  font-weight: 600;
  margin: 0;
}
.user-role {
  font-size: 0.75rem;
  color: rgba(255,255,255,0.6);
  margin: 0;
}
.logout-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px;
  background: rgba(255,255,255,0.1);
  border: none;
  border-radius: 8px;
  color: white;
  font-size: 0.875rem;
  cursor: pointer;
  transition: background 0.2s;
}
.logout-btn:hover {
  background: rgba(255,255,255,0.2);
}
.logout-btn svg {
  width: 16px;
  height: 16px;
}
</style>
