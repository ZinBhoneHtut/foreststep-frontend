<script setup>
import { reactive, ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '../../stores/users.js'
import { useI18n } from 'vue-i18n'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const { t } = useI18n()
const formRef = ref(null)

const isEdit = computed(() => !!route.params.id)
const roleId = computed(() => route.params.id)

const form = reactive({
  name: '',
  description: '',
})

const rules = {
  required: (v) => !!v || t('common.required'),
}

onMounted(async () => {
  if (isEdit.value) {
    await userStore.fetchRoles()
    const role = userStore.roles.find((r) => String(r.id) === String(roleId.value))
    if (role) {
      form.name = role.name || ''
      form.description = role.description || ''
    }
  }
})

const handleSubmit = async () => {
  const { valid } = await formRef.value.validate()
  if (!valid) return
  const payload = { ...form }
  let success
  if (isEdit.value) {
    success = await userStore.updateRole(roleId.value, payload)
  } else {
    success = await userStore.createRole(payload)
  }
  if (success) {
    router.push('/roles')
  }
}

const goBack = () => router.push('/roles')
</script>

<template>
  <v-container fluid class="pa-6">
    <v-row align="center" class="mb-4">
      <v-col cols="12">
        <div class="d-flex align-center">
          <v-btn icon="mdi-arrow-left" variant="text" color="primary" size="small" @click="goBack" />
          <div class="ml-2">
            <h1 class="text-h5 font-weight-bold text-primary">
              {{ isEdit ? $t('rolesPage.form.editTitle') : $t('rolesPage.form.createTitle') }}
            </h1>
            <p class="text-body-2 text-medium-emphasis mb-0">
              {{ isEdit ? $t('rolesPage.form.editSubtitle') : $t('rolesPage.form.createSubtitle') }}
            </p>
          </div>
        </div>
      </v-col>
    </v-row>

    <v-card elevation="1" rounded="lg">
      <v-card-text>
        <v-form ref="formRef" @submit.prevent="handleSubmit">
          <v-row>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="form.name"
                :label="$t('rolesPage.form.roleName')"
                placeholder="ADMIN"
                prepend-inner-icon="mdi-shield-account"
                variant="outlined"
                density="compact"
                :rules="[rules.required]"
                hide-details="auto"
                color="primary"
              />
            </v-col>

            <v-col cols="12" sm="6">
              <v-text-field
                v-model="form.description"
                :label="$t('rolesPage.description')"
                placeholder="Administrator with full access"
                prepend-inner-icon="mdi-text"
                variant="outlined"
                density="compact"
                hide-details="auto"
                color="primary"
              />
            </v-col>
          </v-row>

          <v-alert
            v-if="userStore.error"
            type="error"
            variant="tonal"
            density="compact"
            class="mt-3"
            closable
            rounded="lg"
            @click:close="userStore.error = null"
          >
            <div class="text-caption">{{ userStore.error }}</div>
          </v-alert>
        </v-form>
      </v-card-text>

      <v-card-actions class="justify-end pa-4 pt-0">
        <v-btn
          variant="outlined"
          color="primary"
          size="small"
          class="text-none font-weight-bold"
          @click="goBack"
        >
          {{ $t('common.cancel') }}
        </v-btn>
        <v-btn
          color="primary"
          size="small"
          :loading="userStore.loading"
          :disabled="userStore.loading"
          class="text-none font-weight-bold"
          elevation="1"
          @click="handleSubmit"
        >
          <v-icon icon="mdi-content-save" start size="16" class="mr-1" />
          {{ isEdit ? $t('common.save') : $t('common.create') }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-container>
</template>
