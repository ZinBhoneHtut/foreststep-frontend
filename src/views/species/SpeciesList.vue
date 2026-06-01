<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useSpeciesStore } from '../../stores/species.js'
import { useI18n } from 'vue-i18n'

const router = useRouter()
const speciesStore = useSpeciesStore()
const { t } = useI18n()

const search = ref('')
const deleteDialog = ref(false)
const speciesToDelete = ref(null)

const headers = computed(() => [
  { title: 'ID', key: 'id', sortable: true, align: 'start' },
  { title: t('speciesPage.scientificName'), key: 'scientificName', sortable: true },
  { title: t('speciesPage.commonName'), key: 'commonName', sortable: true },
  { title: t('speciesPage.myanmarName'), key: 'myanmarName', sortable: true },
  { title: t('speciesPage.nativeRegion'), key: 'nativeRegion', sortable: true },
  { title: t('speciesPage.maxHeight'), key: 'maxHeight', sortable: true, align: 'end' },
  { title: t('speciesPage.lifespan'), key: 'lifespan', sortable: true, align: 'end' },
  { title: t('common.actions'), key: 'actions', sortable: false, align: 'center' },
])

onMounted(() => {
  speciesStore.fetchSpecies()
})

const confirmDelete = (s) => {
  speciesToDelete.value = s
  deleteDialog.value = true
}

const handleDelete = async () => {
  if (!speciesToDelete.value) return
  const success = await speciesStore.deleteSpecies(speciesToDelete.value.id)
  if (success) {
    deleteDialog.value = false
    speciesToDelete.value = null
  }
}

const goToNew = () => router.push('/species/new')
const goToEdit = (id) => router.push(`/species/${id}/edit`)
</script>

<template>
  <v-container fluid class="pa-6">
    <v-row align="end" class="mb-4">
      <v-col cols="12" md="6">
        <h1 class="text-h5 font-weight-bold text-primary">{{ $t('speciesPage.title') }}</h1>
        <p class="text-body-2 text-medium-emphasis mb-0">{{ $t('speciesPage.subtitle') }}</p>
      </v-col>
      <v-col cols="12" md="6" class="d-flex align-center ga-2 justify-start justify-md-end">
        <v-text-field
          v-model="search"
          :placeholder="$t('speciesPage.searchPlaceholder')"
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
          {{ $t('speciesPage.newSpecies') }}
        </v-btn>
      </v-col>
    </v-row>

    <v-card elevation="1" rounded="lg">
      <v-data-table
        :headers="headers"
        :items="speciesStore.species"
        :search="search"
        :loading="speciesStore.loading"
        hover
        density="comfortable"
        items-per-page="10"
        class="species-table"
      >
        <template #item.myanmarName="{ item }">
          <span v-if="item.myanmarName" class="text-body-2">{{ item.myanmarName }}</span>
          <span v-else class="text-caption text-disabled">—</span>
        </template>

        <template #item.nativeRegion="{ item }">
          <span v-if="item.nativeRegion" class="text-body-2">{{ item.nativeRegion }}</span>
          <span v-else class="text-caption text-disabled">—</span>
        </template>

        <template #item.maxHeight="{ item }">
          <span v-if="item.maxHeight" class="text-body-2">{{ item.maxHeight }}</span>
          <span v-else class="text-caption text-disabled">—</span>
        </template>

        <template #item.lifespan="{ item }">
          <span v-if="item.lifespan" class="text-body-2">{{ item.lifespan }}</span>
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
            <v-icon icon="mdi-leaf-off" size="40" color="grey-lighten-1" class="mb-2" />
            <p class="text-body-2 text-medium-emphasis">{{ $t('common.noData') }}</p>
          </div>
        </template>
      </v-data-table>
    </v-card>

    <v-dialog v-model="deleteDialog" max-width="420" persistent>
      <v-card rounded="lg">
        <v-card-title class="text-h6 font-weight-bold text-error d-flex align-center pa-4 pb-2">
          <v-icon icon="mdi-alert-circle" size="22" class="mr-2" />
          {{ $t('speciesPage.deleteSpecies') }}
        </v-card-title>
        <v-card-text class="pa-4 text-body-2">
          {{ $t('speciesPage.deleteConfirm', { name: speciesToDelete?.commonName }) }}
        </v-card-text>
        <v-card-actions class="pa-4 pt-0">
          <v-spacer />
          <v-btn variant="text" size="small" @click="deleteDialog = false">{{ $t('common.cancel') }}</v-btn>
          <v-btn color="error" variant="elevated" size="small" @click="handleDelete" :loading="speciesStore.loading">
            {{ $t('common.delete') }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="speciesStore.error" color="error" timeout="4000" location="top">
      {{ speciesStore.error }}
      <template #actions>
        <v-btn variant="text" size="small" @click="speciesStore.error = null">{{ $t('common.close') }}</v-btn>
      </template>
    </v-snackbar>
  </v-container>
</template>

<style scoped>
:deep(.species-table thead th) {
  font-weight: 700 !important;
  color: #1B5E20 !important;
  background-color: #E8F5E9 !important;
  font-size: 0.75rem !important;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

:deep(.species-table tbody tr:hover) {
  background-color: #F1F8E9 !important;
}

:deep(.species-table .v-data-table__td) {
  font-size: 0.875rem !important;
}
</style>
