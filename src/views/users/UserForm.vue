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
const userId = computed(() => route.params.id)

const form = reactive({
  username: '',
  email: '',
  password: '',
  fullName: '',
  phoneNumber: '',
  address: '',
  active: true,
  roleIds: [],
})

const showPassword = ref(false)

const rules = {
  required: (v) => !!v || t('common.required'),
  email: (v) => /.+@.+\..+/.test(v) || 'Invalid email',
  minLength: (v) => !v || v.length >= 6 || 'Min 6 chars',
}

onMounted(async () => {
  await userStore.fetchRoles()
  if (isEdit.value) {
    await userStore.fetchUser(userId.value)
    if (userStore.currentUser) {
      form.username = userStore.currentUser.username || ''
      form.email = userStore.currentUser.email || ''
      form.fullName = userStore.currentUser.fullName || ''
      form.phoneNumber = userStore.currentUser.phoneNumber || ''
      form.address = userStore.currentUser.address || ''
      form.active = userStore.currentUser.active ?? true
      form.roleIds = userStore.currentUser.roles?.map((r) => r.id) || []
    }
  }
})

const handleSubmit = async () => {
  const { valid } = await formRef.value.validate()
  if (!valid) return
  const payload = { ...form }
  let success
  if (isEdit.value) {
    success = await userStore.updateUser(userId.value, payload)
  } else {
    success = await userStore.createUser(payload)
  }
  if (success) {
    router.push('/users')
  }
}

const goBack = () => router.push('/users')
</script>

<template>
  <v-container fluid class="pa-6">
    <v-row align="center" class="mb-4">
      <v-col cols="12">
        <div class="d-flex align-center">
          <v-btn icon="mdi-arrow-left" variant="text" color="primary" size="small" @click="goBack" />
          <div class="ml-2">
            <h1 class="text-h5 font-weight-bold text-primary">
              {{ isEdit ? $t('usersPage.form.editTitle') : $t('usersPage.form.createTitle') }}
            </h1>
            <p class="text-body-2 text-medium-emphasis mb-0">
              {{ isEdit ? $t('usersPage.form.editSubtitle') : $t('usersPage.form.createSubtitle') }}
            </p>
          </div>
        </div>
      </v-col>
    </v-row>

    <v-card elevation="1" rounded="lg">
      <v-card-text>
        <v-form ref="formRef" @submit.prevent="handleSubmit">
          <v-row>
            <v-col cols="12" sm="6" md="4">
              <v-text-field
                v-model="form.username"
                :label="$t('usersPage.username')"
                placeholder="jdoe"
                prepend-inner-icon="mdi-account"
                variant="outlined"
                density="compact"
                :rules="[rules.required]"
                hide-details="auto"
                color="primary"
              />
            </v-col>

            <v-col cols="12" sm="6" md="4">
              <v-text-field
                v-model="form.email"
                :label="$t('usersPage.email')"
                placeholder="jdoe@example.com"
                prepend-inner-icon="mdi-email"
                variant="outlined"
                density="compact"
                type="email"
                :rules="[rules.required, rules.email]"
                hide-details="auto"
                color="primary"
              />
            </v-col>

            <v-col cols="12" sm="6" md="4">
              <v-text-field
                v-model="form.password"
                :label="$t('usersPage.form.password')"
                placeholder="******"
                prepend-inner-icon="mdi-lock"
                variant="outlined"
                density="compact"
                :type="showPassword ? 'text' : 'password'"
                :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
                :rules="[rules.required, rules.minLength]"
                hide-details="auto"
                color="primary"
                @click:append-inner="showPassword = !showPassword"
              />
            </v-col>

            <v-col cols="12" sm="6" md="4">
              <v-text-field
                v-model="form.fullName"
                :label="$t('usersPage.fullName')"
                placeholder="John Doe"
                prepend-inner-icon="mdi-card-account-details"
                variant="outlined"
                density="compact"
                :rules="[rules.required]"
                hide-details="auto"
                color="primary"
              />
            </v-col>

            <v-col cols="12" sm="6" md="4">
              <v-text-field
                v-model="form.phoneNumber"
                :label="$t('usersPage.phone')"
                placeholder="+959123456789"
                prepend-inner-icon="mdi-phone"
                variant="outlined"
                density="compact"
                hide-details="auto"
                color="primary"
              />
            </v-col>

            <v-col cols="12" sm="6" md="4">
              <v-text-field
                v-model="form.address"
                :label="$t('usersPage.form.address')"
                placeholder="Yangon"
                prepend-inner-icon="mdi-map-marker"
                variant="outlined"
                density="compact"
                hide-details="auto"
                color="primary"
              />
            </v-col>

            <v-col cols="12">
              <v-select
                v-model="form.roleIds"
                :label="$t('usersPage.roles')"
                :placeholder="$t('usersPage.form.selectRoles')"
                prepend-inner-icon="mdi-shield-account"
                variant="outlined"
                density="compact"
                :items="userStore.roles"
                item-title="name"
                item-value="id"
                multiple
                chips
                closable-chips
                hide-details="auto"
                color="primary"
              />
            </v-col>

            <v-col cols="12" sm="6" class="d-flex align-center">
              <v-switch
                v-model="form.active"
                color="success"
                :label="$t('usersPage.form.activeAccount')"
                hide-details
                density="compact"
                inset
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
