<script setup>
import { computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '../stores/auth.js'
import { useTreeStore } from '../stores/trees.js'
import { useSpeciesStore } from '../stores/species.js'
import { useUserStore } from '../stores/users.js'

const { t } = useI18n()
const authStore = useAuthStore()
const treeStore = useTreeStore()
const speciesStore = useSpeciesStore()
const userStore = useUserStore()

onMounted(() => {
  treeStore.fetchTrees()
  speciesStore.fetchSpecies()
  userStore.fetchUsers()
})

const stats = computed(() => ({
  trees: treeStore.trees.length,
  species: speciesStore.species.length,
  users: userStore.users.length,
  healthyTrees: treeStore.trees.filter(t =>
    t.healthStatus === 'EXCELLENT' || t.healthStatus === 'GOOD'
  ).length,
}))

const recentTrees = computed(() => {
  return [...treeStore.trees].slice(0, 5)
})

const healthBreakdown = computed(() => {
  const total = treeStore.trees.length || 1
  const counts = {
    Excellent: 0, Good: 0, Fair: 0, Poor: 0, Critical: 0,
  }
  treeStore.trees.forEach(t => {
    const key = t.healthStatus?.toLowerCase()
    if (key === 'excellent') counts.Excellent++
    if (key === 'good') counts.Good++
    if (key === 'fair') counts.Fair++
    if (key === 'poor') counts.Poor++
    if (key === 'critical') counts.Critical++
  })
  return [
    { label: t('treesPage.healthStatuses.excellent'), count: counts.Excellent, percent: (counts.Excellent / total) * 100, colorClass: 'bg-excellent' },
    { label: t('treesPage.healthStatuses.good'), count: counts.Good, percent: (counts.Good / total) * 100, colorClass: 'bg-good' },
    { label: t('treesPage.healthStatuses.fair'), count: counts.Fair, percent: (counts.Fair / total) * 100, colorClass: 'bg-fair' },
    { label: t('treesPage.healthStatuses.poor'), count: counts.Poor, percent: (counts.Poor / total) * 100, colorClass: 'bg-poor' },
    { label: t('treesPage.healthStatuses.critical'), count: counts.Critical, percent: (counts.Critical / total) * 100, colorClass: 'bg-critical' },
  ]
})
</script>

<template>
  <div class="home-view">
    <div class="welcome-banner">
      <div class="welcome-content">
        <h1>{{ $t('dashboard.welcome', { name: authStore.fullName || authStore.username }) }}</h1>
        <p>{{ $t('dashboard.description') }}</p>
      </div>
      <div class="welcome-decoration">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M12 22v-8"/>
          <path d="M12 14c-3 0-6-2-6-5s3-5 6-5 6 2 6 5-3 5-6 5z"/>
        </svg>
      </div>
    </div>

    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon trees-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 22v-8"/>
            <path d="M12 14c-3 0-6-2-6-5s3-5 6-5 6 2 6 5-3 5-6 5z"/>
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-value">{{ stats.trees }}</span>
          <span class="stat-label">{{ $t('dashboard.stats.totalTrees') }}</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon species-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <path d="M12 2a10 10 0 00-6.5 17.5L12 12l6.5 7.5A10 10 0 0012 2z"/>
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-value">{{ stats.species }}</span>
          <span class="stat-label">{{ $t('dashboard.stats.species') }}</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon users-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 00-3-3.87"/>
            <path d="M16 3.13a4 4 0 010 7.75"/>
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-value">{{ stats.users }}</span>
          <span class="stat-label">{{ $t('dashboard.stats.users') }}</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon healthy-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
            <polyline points="22 4 12 14.01 9 11.01"/>
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-value">{{ stats.healthyTrees }}</span>
          <span class="stat-label">{{ $t('dashboard.stats.healthyTrees') }}</span>
        </div>
      </div>
    </div>

    <div class="dashboard-sections">
      <div class="section-card">
        <div class="section-header">
          <h3>{{ $t('dashboard.recentTrees') }}</h3>
          <router-link to="/trees" class="view-all">{{ $t('dashboard.viewAll') }}</router-link>
        </div>
        <div v-if="treeStore.loading" class="loading">{{ $t('common.loading') }}</div>
        <div v-else-if="recentTrees.length === 0" class="empty">{{ $t('common.noData') }}</div>
        <div v-else class="tree-list">
          <div v-for="tree in recentTrees" :key="tree.id" class="tree-item">
            <div class="tree-badge" :class="tree.healthStatus?.toLowerCase()">
              {{ tree.healthStatus?.charAt(0) || '?' }}
            </div>
            <div class="tree-details">
              <span class="tree-name">{{ tree.registrationNumber }}</span>
              <span class="tree-meta">{{ tree.treeSpecies?.commonName }} &middot; {{ tree.location }}</span>
            </div>
            <span class="tree-status" :class="tree.status?.toLowerCase()">{{ tree.status }}</span>
          </div>
        </div>
      </div>

      <div class="section-card">
        <div class="section-header">
          <h3>{{ $t('dashboard.healthOverview') }}</h3>
        </div>
        <div class="health-bars">
          <div v-for="item in healthBreakdown" :key="item.label" class="health-bar">
            <div class="health-label">
              <span>{{ item.label }}</span>
              <span class="health-count">{{ item.count }}</span>
            </div>
            <div class="health-track">
              <div class="health-fill" :class="item.colorClass" :style="{ width: item.percent + '%' }"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.home-view {
  max-width: 1200px;
}
.welcome-banner {
  background: #064e3b;
  border-radius: 16px;
  padding: 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
  color: white;
  position: relative;
  overflow: hidden;
}
.welcome-banner::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -10%;
  width: 300px;
  height: 300px;
  background: rgba(34, 197, 94, 0.15);
  border-radius: 50%;
}
.welcome-content {
  position: relative;
  z-index: 1;
}
.welcome-content h1 {
  font-size: 1.75rem;
  font-weight: 700;
  margin: 0 0 8px;
}
.welcome-content p {
  margin: 0;
  opacity: 0.9;
}
.welcome-decoration {
  width: 80px;
  height: 80px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  z-index: 1;
}
.welcome-decoration svg {
  width: 40px;
  height: 40px;
  color: #22c55e;
}
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}
.stat-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 14px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}
.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.stat-icon svg {
  width: 24px;
  height: 24px;
}
.trees-icon {
  background: #dcfce7;
  color: #16a34a;
}
.species-icon {
  background: #ecfccb;
  color: #65a30d;
}
.users-icon {
  background: #e0f2fe;
  color: #0284c7;
}
.healthy-icon {
  background: #d1fae5;
  color: #059669;
}
.stat-info {
  display: flex;
  flex-direction: column;
}
.stat-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #111827;
}
.stat-label {
  font-size: 0.875rem;
  color: #6b7280;
}
.dashboard-sections {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 16px;
}
.section-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.section-header h3 {
  font-size: 1rem;
  font-weight: 600;
  color: #111827;
  margin: 0;
}
.view-all {
  font-size: 0.875rem;
  color: #16a34a;
  text-decoration: none;
  font-weight: 500;
}
.view-all:hover {
  text-decoration: underline;
}
.loading, .empty {
  text-align: center;
  padding: 24px;
  color: #6b7280;
}
.tree-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.tree-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  background: #f9fafb;
  transition: background 0.2s;
}
.tree-item:hover {
  background: #f3f4f6;
}
.tree-badge {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 700;
  color: white;
  flex-shrink: 0;
}
.tree-badge.excellent, .tree-badge.good {
  background: #22c55e;
}
.tree-badge.fair {
  background: #f59e0b;
}
.tree-badge.poor, .tree-badge.critical {
  background: #ef4444;
}
.tree-details {
  flex: 1;
  display: flex;
  flex-direction: column;
}
.tree-name {
  font-size: 0.875rem;
  font-weight: 600;
  color: #111827;
}
.tree-meta {
  font-size: 0.75rem;
  color: #6b7280;
}
.tree-status {
  font-size: 0.75rem;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 6px;
  text-transform: capitalize;
}
.tree-status.planted {
  background: #dbeafe;
  color: #1d4ed8;
}
.tree-status.growing {
  background: #dcfce7;
  color: #15803d;
}
.tree-status.mature {
  background: #f3e8ff;
  color: #7e22ce;
}
.tree-status.needs-care {
  background: #fef3c7;
  color: #b45309;
}
.tree-status.removed {
  background: #fee2e2;
  color: #dc2626;
}
.health-bars {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.health-label {
  display: flex;
  justify-content: space-between;
  font-size: 0.875rem;
  margin-bottom: 4px;
}
.health-count {
  font-weight: 600;
  color: #6b7280;
}
.health-track {
  height: 8px;
  background: #f3f4f6;
  border-radius: 4px;
  overflow: hidden;
}
.health-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.5s ease;
}
.bg-excellent { background: #22c55e; }
.bg-good { background: #84cc16; }
.bg-fair { background: #f59e0b; }
.bg-poor { background: #f97316; }
.bg-critical { background: #ef4444; }

@media (max-width: 1024px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .dashboard-sections {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 640px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>
