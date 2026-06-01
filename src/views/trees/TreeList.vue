<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useTreeStore } from '../../stores/trees.js'
import { resolveImageUrl } from '../../utils/imageUrl.js'
import { useI18n } from 'vue-i18n'

const router = useRouter()
const treeStore = useTreeStore()
const { t } = useI18n()

const search = ref('')
const deleteDialog = ref(false)
const treeToDelete = ref(null)

const headers = computed(() => [
  { title: 'ID', key: 'id', sortable: true, align: 'start' },
  { title: t('treesPage.regNo'), key: 'registrationNumber', sortable: true },
  { title: t('treesPage.images'), key: 'images', sortable: false, align: 'center' },
  { title: t('treesPage.species'), key: 'treeSpecies.commonName', sortable: true },
  { title: t('treesPage.owner'), key: 'owner.username', sortable: true },
  { title: t('treesPage.status'), key: 'status', sortable: true, align: 'center' },
  { title: t('treesPage.health'), key: 'healthStatus', sortable: true, align: 'center' },
  { title: t('treesPage.height'), key: 'height', sortable: true, align: 'end' },
  { title: t('common.actions'), key: 'actions', sortable: false, align: 'center' },
])

onMounted(() => {
  treeStore.fetchTrees()
})

const statusColor = (status) => {
  const map = {
    PLANTED: 'info',
    GROWING: 'success',
    MATURE: 'primary',
    NEEDS_CARE: 'warning',
    REMOVED: 'error',
  }
  return map[status] || 'grey'
}

const healthColor = (health) => {
  const map = {
    EXCELLENT: 'success',
    GOOD: 'primary',
    FAIR: 'warning',
    POOR: 'error',
    CRITICAL: 'error',
  }
  return map[health] || 'grey'
}

const formatStatus = (status) => {
  const map = {
    PLANTED: t('treesPage.statuses.planted'),
    GROWING: t('treesPage.statuses.growing'),
    MATURE: t('treesPage.statuses.mature'),
    NEEDS_CARE: t('treesPage.statuses.needsCare'),
    REMOVED: t('treesPage.statuses.removed'),
  }
  return map[status] || status
}

const formatHealth = (health) => {
  const map = {
    EXCELLENT: t('treesPage.healthStatuses.excellent'),
    GOOD: t('treesPage.healthStatuses.good'),
    FAIR: t('treesPage.healthStatuses.fair'),
    POOR: t('treesPage.healthStatuses.poor'),
    CRITICAL: t('treesPage.healthStatuses.critical'),
  }
  return map[health] || health
}

const confirmDelete = (tree) => {
  treeToDelete.value = tree
  deleteDialog.value = true
}

const handleDelete = async () => {
  if (!treeToDelete.value) return
  const result = await treeStore.deleteTree(treeToDelete.value.id)
  if (result.success) {
    deleteDialog.value = false
    treeToDelete.value = null
  }
}

const goToNew = () => router.push('/trees/new')
const goToEdit = (id) => router.push(`/trees/${id}/edit`)
</script>

<template>
  <v-container fluid class="pa-6">
    <!-- Page Header -->
    <v-row align="end" class="mb-4">
      <v-col cols="12" md="6">
        <h1 class="text-h5 font-weight-bold text-primary">{{ $t('treesPage.title') }}</h1>
        <p class="text-body-2 text-medium-emphasis mb-0">{{ $t('treesPage.subtitle') }}</p>
      </v-col>
      <v-col cols="12" md="6" class="d-flex align-center ga-2 justify-start justify-md-end">
        <v-text-field
          v-model="search"
          :placeholder="$t('treesPage.searchPlaceholder')"
          variant="outlined"
          density="compact"
          hide-details
          clearable
          single-line
          color="primary"
          prepend-inner-icon="mdi-magnify"
          style="max-width: 280px"
        />
        <v-btn
          color="primary"
          prepend-icon="mdi-plus"
          @click="goToNew"
          class="text-none font-weight-bold"
          size="small"
        >
          {{ $t('treesPage.newTree') }}
        </v-btn>
      </v-col>
    </v-row>

    <!-- Data Table -->
    <v-card elevation="1" rounded="lg">
      <v-data-table
        :headers="headers"
        :items="treeStore.trees"
        :search="search"
        :loading="treeStore.loading"
        hover
        density="comfortable"
        items-per-page="10"
        class="tree-table"
      >
        <template #item.images="{ item }">
          <div class="d-flex justify-center">
            <v-avatar
              v-if="item.images?.length"
              size="32"
              rounded="lg"
            >
              <v-img
                :src="resolveImageUrl(item.images[0].url)"
                :alt="item.images[0].originalFileName"
                cover
              />
            </v-avatar>
            <v-chip
              v-else
              size="x-small"
              variant="tonal"
              color="grey"
              class="font-weight-medium"
            >
              —
            </v-chip>
          </div>
        </template>

        <template #item.treeSpecies.commonName="{ item }">
          <span class="text-body-2">{{ item.treeSpecies?.commonName || '—' }}</span>
        </template>

        <template #item.owner.username="{ item }">
          <span class="text-body-2">{{ item.owner?.username || '—' }}</span>
        </template>

        <template #item.status="{ item }">
          <v-chip
            :color="statusColor(item.status)"
            variant="tonal"
            size="x-small"
            class="font-weight-bold"
          >
            {{ formatStatus(item.status) }}
          </v-chip>
        </template>

        <template #item.healthStatus="{ item }">
          <v-chip
            :color="healthColor(item.healthStatus)"
            variant="tonal"
            size="x-small"
            class="font-weight-bold"
          >
            {{ formatHealth(item.healthStatus) }}
          </v-chip>
        </template>

        <template #item.height="{ item }">
          <span v-if="item.height" class="text-body-2">{{ item.height }}</span>
          <span v-else class="text-caption text-disabled">—</span>
        </template>

        <template #item.actions="{ item }">
          <div class="d-flex justify-center ga-1">
            <v-btn
              icon="mdi-pencil"
              variant="text"
              color="primary"
              size="x-small"
              @click="goToEdit(item.id)"
            />
            <v-btn
              icon="mdi-delete"
              variant="text"
              color="error"
              size="x-small"
              @click="confirmDelete(item)"
            />
          </div>
        </template>

        <template #no-data>
          <div class="text-center py-8">
            <v-icon icon="mdi-tree-off" size="40" color="grey-lighten-1" class="mb-2" />
            <p class="text-body-2 text-medium-emphasis">{{ $t('common.noData') }}</p>
          </div>
        </template>
      </v-data-table>
    </v-card>

    <!-- Delete Dialog -->
    <v-dialog v-model="deleteDialog" max-width="420" persistent>
      <v-card rounded="lg">
        <v-card-title class="text-h6 font-weight-bold text-error d-flex align-center pa-4 pb-2">
          <v-icon icon="mdi-alert-circle" size="22" class="mr-2" />
          {{ $t('treesPage.deleteTree') }}
        </v-card-title>
        <v-card-text class="pa-4 text-body-2">
          {{ $t('treesPage.deleteConfirm', { name: treeToDelete?.registrationNumber }) }}
        </v-card-text>
        <v-card-actions class="pa-4 pt-0">
          <v-spacer />
          <v-btn variant="text" size="small" @click="deleteDialog = false">{{ $t('common.cancel') }}</v-btn>
          <v-btn color="error" variant="elevated" size="small" @click="handleDelete" :loading="treeStore.loading">
            {{ $t('common.delete') }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="treeStore.error" color="error" timeout="4000" location="top">
      {{ treeStore.error }}
      <template #actions>
        <v-btn variant="text" size="small" @click="treeStore.error = null">{{ $t('common.close') }}</v-btn>
      </template>
    </v-snackbar>
  </v-container>
</template>

<style scoped>
:deep(.tree-table thead th) {
  font-weight: 700 !important;
  color: #1B5E20 !important;
  background-color: #E8F5E9 !important;
  font-size: 0.75rem !important;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

:deep(.tree-table tbody tr:hover) {
  background-color: #F1F8E9 !important;
}

:deep(.tree-table .v-data-table__td) {
  font-size: 0.875rem !important;
}
</style>
