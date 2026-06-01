<script setup>
import { reactive, ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSpeciesStore } from '../../stores/species.js'
import { useI18n } from 'vue-i18n'

const route = useRoute()
const router = useRouter()
const speciesStore = useSpeciesStore()
const { t } = useI18n()
const formRef = ref(null)

const isEdit = computed(() => !!route.params.id)
const speciesId = computed(() => route.params.id)

const form = reactive({
  scientificName: '',
  commonName: '',
  myanmarName: '',
  description: '',
  nativeRegion: '',
  maxHeight: null,
  lifespan: null,
})

const rules = {
  required: (v) => !!v || t('common.required'),
}

onMounted(async () => {
  if (isEdit.value) {
    await speciesStore.fetchSpeciesById(speciesId.value)
    if (speciesStore.currentSpecies) {
      form.scientificName = speciesStore.currentSpecies.scientificName || ''
      form.commonName = speciesStore.currentSpecies.commonName || ''
      form.myanmarName = speciesStore.currentSpecies.myanmarName || ''
      form.description = speciesStore.currentSpecies.description || ''
      form.nativeRegion = speciesStore.currentSpecies.nativeRegion || ''
      form.maxHeight = speciesStore.currentSpecies.maxHeight || null
      form.lifespan = speciesStore.currentSpecies.lifespan || null
    }
  }
})

const handleSubmit = async () => {
  const { valid } = await formRef.value.validate()
  if (!valid) return
  const payload = { ...form }
  if (!payload.maxHeight) delete payload.maxHeight
  if (!payload.lifespan) delete payload.lifespan
  let success
  if (isEdit.value) {
    success = await speciesStore.updateSpecies(speciesId.value, payload)
  } else {
    success = await speciesStore.createSpecies(payload)
  }
  if (success) {
    router.push('/species')
  }
}

const goBack = () => router.push('/species')
</script>

<template>
  <v-container fluid class="pa-6">
    <v-row align="center" class="mb-4">
      <v-col cols="12">
        <div class="d-flex align-center">
          <v-btn icon="mdi-arrow-left" variant="text" color="primary" size="small" @click="goBack" />
          <div class="ml-2">
            <h1 class="text-h5 font-weight-bold text-primary">
              {{ isEdit ? $t('speciesPage.form.editTitle') : $t('speciesPage.form.createTitle') }}
            </h1>
            <p class="text-body-2 text-medium-emphasis mb-0">
              {{ isEdit ? $t('speciesPage.form.editSubtitle') : $t('speciesPage.form.createSubtitle') }}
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
                v-model="form.scientificName"
                :label="$t('speciesPage.scientificName')"
                placeholder="Quercus robur"
                prepend-inner-icon="mdi-flask"
                variant="outlined"
                density="compact"
                :rules="[rules.required]"
                hide-details="auto"
                color="primary"
              />
            </v-col>

            <v-col cols="12" sm="6">
              <v-text-field
                v-model="form.commonName"
                :label="$t('speciesPage.commonName')"
                placeholder="English Oak"
                prepend-inner-icon="mdi-leaf"
                variant="outlined"
                density="compact"
                :rules="[rules.required]"
                hide-details="auto"
                color="primary"
              />
            </v-col>

            <v-col cols="12" sm="6">
              <v-text-field
                v-model="form.myanmarName"
                :label="$t('speciesPage.myanmarName')"
                placeholder="အုတ်သစ်ပင်"
                prepend-inner-icon="mdi-abjad-arabic"
                variant="outlined"
                density="compact"
                hide-details="auto"
                color="primary"
              />
            </v-col>

            <v-col cols="12">
              <v-textarea
                v-model="form.description"
                :label="$t('speciesPage.form.description')"
                placeholder="Brief description of the species..."
                prepend-inner-icon="mdi-text"
                variant="outlined"
                density="compact"
                rows="3"
                hide-details="auto"
                color="primary"
              />
            </v-col>

            <v-col cols="12" sm="6" md="4">
              <v-text-field
                v-model="form.nativeRegion"
                :label="$t('speciesPage.nativeRegion')"
                placeholder="Europe, Asia"
                prepend-inner-icon="mdi-earth"
                variant="outlined"
                density="compact"
                hide-details="auto"
                color="primary"
              />
            </v-col>

            <v-col cols="12" sm="6" md="4">
              <v-text-field
                v-model="form.maxHeight"
                :label="$t('speciesPage.maxHeight')"
                placeholder="25"
                prepend-inner-icon="mdi-arrow-expand-vertical"
                variant="outlined"
                density="compact"
                type="number"
                hide-details="auto"
                color="primary"
              />
            </v-col>

            <v-col cols="12" sm="6" md="4">
              <v-text-field
                v-model="form.lifespan"
                :label="$t('speciesPage.lifespan')"
                placeholder="200"
                prepend-inner-icon="mdi-timer"
                variant="outlined"
                density="compact"
                type="number"
                hide-details="auto"
                color="primary"
              />
            </v-col>
          </v-row>

          <v-alert
            v-if="speciesStore.error"
            type="error"
            variant="tonal"
            density="compact"
            class="mt-3"
            closable
            rounded="lg"
            @click:close="speciesStore.error = null"
          >
            <div class="text-caption">{{ speciesStore.error }}</div>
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
          :loading="speciesStore.loading"
          :disabled="speciesStore.loading"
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
