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
const userToDelete = ref(null)

const headers = computed(() => [
  { title: 'ID', key: 'id', sortable: true, align: 'start' },
  { title: t('usersPage.username'), key: 'username', sortable: true },
  { title: t('usersPage.email'), key: 'email', sortable: true },
  { title: t('usersPage.fullName'), key: 'fullName', sortable: true },
  { title: t('usersPage.phone'), key: 'phoneNumber', sortable: true },
  { title: t('usersPage.roles'), key: 'roles', sortable: false },
  { title: t('usersPage.active'), key: 'active', sortable: true, align: 'center' },
  { title: t('common.actions'), key: 'actions', sortable: false, align: 'center' },
])

onMounted(() => {
  userStore.fetchUsers()
  userStore.fetchRoles()
})

const confirmDelete = (user) => {
  userToDelete.value = user
  deleteDialog.value = true
}

const handleDelete = async () => {
  if (!userToDelete.value) return
  const success = await userStore.deleteUser(userToDelete.value.id)
  if (success) {
    deleteDialog.value = false
    userToDelete.value = null
  }
}

const goToNew = () => router.push('/users/new')
const goToEdit = (id) => router.push(`/users/${id}/edit`)
</script>

<template>
  <v-container fluid class="pa-6">
    <v-row align="end" class="mb-4">
      <v-col cols="12" md="6">
        <h1 class="text-h5 font-weight-bold text-primary">{{ $t('usersPage.title') }}</h1>
        <p class="text-body-2 text-medium-emphasis mb-0">{{ $t('usersPage.subtitle') }}</p>
      </v-col>
      <v-col cols="12" md="6" class="d-flex align-center ga-2 justify-start justify-md-end">
        <v-text-field
          v-model="search"
          :placeholder="$t('usersPage.searchPlaceholder')"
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
          {{ $t('usersPage.newUser') }}
        </v-btn>
      </v-col>
    </v-row>

    <v-card elevation="1" rounded="lg">
      <v-data-table
        :headers="headers"
        :items="userStore.users"
        :search="search"
        :loading="userStore.loading"
        hover
        density="comfortable"
        items-per-page="10"
        class="user-table"
      >
        <template #item.roles="{ item }">
          <div class="d-flex flex-wrap ga-1">
            <v-chip
              v-for="role in item.roles"
              :key="role.id"
              color="primary"
              variant="tonal"
              size="x-small"
              class="font-weight-medium"
            >
              {{ role.name }}
            </v-chip>
            <span v-if="!item.roles || item.roles.length === 0" class="text-caption text-disabled">—</span>
          </div>
        </template>

        <template #item.active="{ item }">
          <v-chip
            :color="item.active ? 'success' : 'error'"
            variant="tonal"
            size="x-small"
            class="font-weight-bold"
          >
            {{ item.active ? $t('common.active') : $t('common.inactive') }}
          </v-chip>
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
            <v-icon icon="mdi-account-off" size="40" color="grey-lighten-1" class="mb-2" />
            <p class="text-body-2 text-medium-emphasis">{{ $t('common.noData') }}</p>
          </div>
        </template>
      </v-data-table>
    </v-card>

    <v-dialog v-model="deleteDialog" max-width="420" persistent>
      <v-card rounded="lg">
        <v-card-title class="text-h6 font-weight-bold text-error d-flex align-center pa-4 pb-2">
          <v-icon icon="mdi-alert-circle" size="22" class="mr-2" />
          {{ $t('usersPage.deleteUser') }}
        </v-card-title>
        <v-card-text class="pa-4 text-body-2">
          {{ $t('usersPage.deleteConfirm', { name: userToDelete?.username }) }}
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
:deep(.user-table thead th) {
  font-weight: 700 !important;
  color: #1B5E20 !important;
  background-color: #E8F5E9 !important;
  font-size: 0.75rem !important;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

:deep(.user-table tbody tr:hover) {
  background-color: #F1F8E9 !important;
}

:deep(.user-table .v-data-table__td) {
  font-size: 0.875rem !important;
}
</style>
