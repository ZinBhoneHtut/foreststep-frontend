<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../../stores/users.js'
import { useI18n } from 'vue-i18n'

const router = useRouter()
const userStore = useUserStore()
const { t } = useI18n()

const search = ref('')
const deleteDialog = ref(false)
const roleToDelete = ref(null)

const headers = computed(() => [
  { title: 'ID', key: 'id', sortable: true, align: 'start' },
  { title: t('rolesPage.name'), key: 'name', sortable: true },
  { title: t('rolesPage.description'), key: 'description', sortable: true },
  { title: t('common.actions'), key: 'actions', sortable: false, align: 'center' },
])

onMounted(() => {
  userStore.fetchRoles()
})

const confirmDelete = (role) => {
  roleToDelete.value = role
  deleteDialog.value = true
}

const handleDelete = async () => {
  if (!roleToDelete.value) return
  const success = await userStore.deleteRole(roleToDelete.value.id)
  if (success) {
    deleteDialog.value = false
    roleToDelete.value = null
  }
}

const goToNew = () => router.push('/roles/new')
const goToEdit = (id) => router.push(`/roles/${id}/edit`)
</script>

<template>
  <v-container fluid class="pa-6">
    <v-row align="end" class="mb-4">
      <v-col cols="12" md="6">
        <h1 class="text-h5 font-weight-bold text-primary">{{ $t('rolesPage.title') }}</h1>
        <p class="text-body-2 text-medium-emphasis mb-0">{{ $t('rolesPage.subtitle') }}</p>
      </v-col>
      <v-col cols="12" md="6" class="d-flex align-center ga-2 justify-start justify-md-end">
        <v-text-field
          v-model="search"
          :placeholder="$t('rolesPage.searchPlaceholder')"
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
          {{ $t('rolesPage.newRole') }}
        </v-btn>
      </v-col>
    </v-row>

    <v-card elevation="1" rounded="lg">
      <v-data-table
        :headers="headers"
        :items="userStore.roles"
        :search="search"
        :loading="userStore.loading"
        hover
        density="comfortable"
        items-per-page="10"
        class="role-table"
      >
        <template #item.description="{ item }">
          <span v-if="item.description" class="text-body-2">{{ item.description }}</span>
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
            <v-icon icon="mdi-shield-off" size="40" color="grey-lighten-1" class="mb-2" />
            <p class="text-body-2 text-medium-emphasis">{{ $t('common.noData') }}</p>
          </div>
        </template>
      </v-data-table>
    </v-card>

    <v-dialog v-model="deleteDialog" max-width="420" persistent>
      <v-card rounded="lg">
        <v-card-title class="text-h6 font-weight-bold text-error d-flex align-center pa-4 pb-2">
          <v-icon icon="mdi-alert-circle" size="22" class="mr-2" />
          {{ $t('rolesPage.deleteRole') }}
        </v-card-title>
        <v-card-text class="pa-4 text-body-2">
          {{ $t('rolesPage.deleteConfirm', { name: roleToDelete?.name }) }}
        </v-card-text>
        <v-card-actions class="pa-4 pt-0">
          <v-spacer />
          <v-btn variant="text" size="small" @click="deleteDialog = false">{{ $t('common.cancel') }}</v-btn>
          <v-btn color="error" variant="elevated" size="small" @click="handleDelete" :loading="userStore.loading">
            {{ $t('common.delete') }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="userStore.error" color="error" timeout="4000" location="top">
      {{ userStore.error }}
      <template #actions>
        <v-btn variant="text" size="small" @click="userStore.error = null">{{ $t('common.close') }}</v-btn>
      </template>
    </v-snackbar>
  </v-container>
</template>

<style scoped>
:deep(.role-table thead th) {
  font-weight: 700 !important;
  color: #1B5E20 !important;
  background-color: #E8F5E9 !important;
  font-size: 0.75rem !important;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

:deep(.role-table tbody tr:hover) {
  background-color: #F1F8E9 !important;
}

:deep(.role-table .v-data-table__td) {
  font-size: 0.875rem !important;
}
</style>
