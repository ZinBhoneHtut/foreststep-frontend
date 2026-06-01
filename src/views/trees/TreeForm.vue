<script setup>
import { reactive, ref, onMounted, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTreeStore } from '../../stores/trees.js'
import { useSpeciesStore } from '../../stores/species.js'
import { useUserStore } from '../../stores/users.js'
import { resolveImageUrl } from '../../utils/imageUrl.js'

const route = useRoute()
const router = useRouter()
const treeStore = useTreeStore()
const speciesStore = useSpeciesStore()
const userStore = useUserStore()

const formRef = ref(null)
const fileInput = ref(null)

const isEdit = computed(() => !!route.params.id)
const treeId = computed(() => route.params.id)

const form = reactive({
  speciesId: null,
  ownerId: null,
  plantedDate: '',
  location: '',
  latitude: null,
  longitude: null,
  status: 'PLANTED',
  healthStatus: 'GOOD',
  height: null,
  notes: '',
})

const serverErrors = reactive({})
const selectedFiles = ref([])
const previewUrls = ref([])

const rules = {
  required: (v) => !!v || 'Required',
}

const statusItems = ['PLANTED', 'GROWING', 'MATURE', 'NEEDS_CARE', 'REMOVED']
const healthItems = ['EXCELLENT', 'GOOD', 'FAIR', 'POOR', 'CRITICAL']

onMounted(async () => {
  resetImageState()
  await Promise.all([
    speciesStore.fetchSpecies(),
    userStore.fetchUsers(),
  ])
  if (isEdit.value) {
    await treeStore.fetchTree(treeId.value)
    if (treeStore.currentTree) {
      form.speciesId = treeStore.currentTree.treeSpecies?.id || null
      form.ownerId = treeStore.currentTree.owner?.id || null
      form.plantedDate = treeStore.currentTree.plantedDate || ''
      form.location = treeStore.currentTree.location || ''
      form.latitude = treeStore.currentTree.latitude || null
      form.longitude = treeStore.currentTree.longitude || null
      form.status = treeStore.currentTree.status || 'PLANTED'
      form.healthStatus = treeStore.currentTree.healthStatus || 'GOOD'
      form.height = treeStore.currentTree.height || null
      form.notes = treeStore.currentTree.notes || ''
    }
  }
})

const clearServerErrors = () => {
  Object.keys(serverErrors).forEach((key) => delete serverErrors[key])
}

const handleSubmit = async () => {
  const { valid } = await formRef.value.validate()
  if (!valid) return
  clearServerErrors()

  const payload = { ...form }
  if (!payload.plantedDate) delete payload.plantedDate
  if (!payload.latitude) delete payload.latitude
  if (!payload.longitude) delete payload.longitude
  if (!payload.height) delete payload.height

  if (isEdit.value) {
    const result = await treeStore.updateTree(treeId.value, payload)
    if (result.success) {
      router.push('/trees')
    } else if (result.error?.details) {
      Object.assign(serverErrors, result.error.details)
    }
    return
  }

  const result = await treeStore.createTree(payload)
  if (!result.success) {
    if (result.error?.details) {
      Object.assign(serverErrors, result.error.details)
    }
    return
  }

  if (selectedFiles.value.length > 0 && result.tree?.id) {
    const uploadResult = await treeStore.uploadTreeImages(result.tree.id, selectedFiles.value)
    if (!uploadResult.success) {
      router.push(`/trees/${result.tree.id}/edit`)
      return
    }
  }
  router.push('/trees')
}

const triggerFileInput = () => {
  fileInput.value?.click()
}

const onFilesSelected = (event) => {
  const files = Array.from(event.target.files || [])
  if (!files.length) return
  const validFiles = files.filter((file) => {
    const isImage = file.type.startsWith('image/')
    const isValidSize = file.size <= 5 * 1024 * 1024
    return isImage && isValidSize
  })
  selectedFiles.value = [...selectedFiles.value, ...validFiles]
  validFiles.forEach((file) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      previewUrls.value.push({
        name: file.name,
        url: e.target.result,
        isNew: true,
        file,
      })
    }
    reader.readAsDataURL(file)
  })
  event.target.value = ''
}

const removePreview = (index) => {
  previewUrls.value.splice(index, 1)
  selectedFiles.value.splice(index, 1)
}

const uploadImages = async () => {
  if (!selectedFiles.value.length || !isEdit.value) return
  const result = await treeStore.uploadTreeImages(treeId.value, selectedFiles.value)
  if (result.success) {
    selectedFiles.value = []
    previewUrls.value = previewUrls.value.filter((p) => !p.isNew)
    if (result.images) {
      result.images.forEach((img) => {
        previewUrls.value.push({
          id: img.id,
          name: img.originalFileName,
          url: resolveImageUrl(img.url),
          isNew: false,
        })
      })
    }
  }
}

const deleteImage = async (imageId) => {
  if (!isEdit.value) return
  const result = await treeStore.deleteTreeImage(treeId.value, imageId)
  if (result.success) {
    previewUrls.value = previewUrls.value.filter((p) => p.id !== imageId)
  }
}

const loadExistingImages = () => {
  const images = treeStore.currentTree?.images || []
  previewUrls.value = images.map((img) => ({
    id: img.id,
    name: img.originalFileName,
    url: resolveImageUrl(img.url),
    isNew: false,
  }))
}

watch(
  () => treeStore.currentTree,
  () => {
    if (isEdit.value) loadExistingImages()
  },
  { immediate: true }
)

const resetImageState = () => {
  selectedFiles.value = []
  previewUrls.value = []
}

const goBack = () => router.push('/trees')
</script>

<template>
  <v-container fluid class="pa-6">
    <!-- Page Header -->
    <v-row align="center" class="mb-4">
      <v-col cols="12">
        <div class="d-flex align-center">
          <v-btn icon="mdi-arrow-left" variant="text" color="primary" size="small" @click="goBack" />
          <div class="ml-2">
            <h1 class="text-h5 font-weight-bold text-primary">
              {{ isEdit ? $t('treesPage.editTree') : $t('treesPage.newTree') }}
            </h1>
            <p class="text-body-2 text-medium-emphasis mb-0">
              {{ isEdit ? $t('treesPage.form.editSubtitle') : $t('treesPage.form.createSubtitle') }}
            </p>
          </div>
        </div>
      </v-col>
    </v-row>

    <!-- Main Form -->
    <v-card elevation="1" rounded="lg">
      <v-card-text>
        <v-form ref="formRef" @submit.prevent="handleSubmit">
          <v-row>
            <v-col cols="12" sm="6" md="4">
              <v-select
                v-model="form.speciesId"
                :label="$t('treesPage.form.selectSpecies')"
                placeholder="Select species"
                prepend-inner-icon="mdi-leaf"
                variant="outlined"
                density="compact"
                :items="speciesStore.species"
                item-title="commonName"
                item-value="id"
                :rules="[rules.required]"
                :error-messages="serverErrors.speciesId ? [serverErrors.speciesId] : []"
                hide-details="auto"
                color="primary"
                :loading="speciesStore.loading"
              />
            </v-col>

            <v-col cols="12" sm="6" md="4">
              <v-select
                v-model="form.ownerId"
                :label="$t('treesPage.form.selectOwner')"
                placeholder="Select owner"
                prepend-inner-icon="mdi-account"
                variant="outlined"
                density="compact"
                :items="userStore.users"
                item-title="username"
                item-value="id"
                :rules="[rules.required]"
                :error-messages="serverErrors.ownerId ? [serverErrors.ownerId] : []"
                hide-details="auto"
                color="primary"
                :loading="userStore.loading"
              />
            </v-col>

            <v-col cols="12" sm="6" md="4">
              <v-text-field
                v-model="form.plantedDate"
                :label="$t('treesPage.form.plantedDate')"
                placeholder="YYYY-MM-DD"
                prepend-inner-icon="mdi-calendar"
                variant="outlined"
                density="compact"
                type="date"
                hide-details="auto"
                color="primary"
              />
            </v-col>

            <v-col cols="12" sm="6" md="4">
              <v-text-field
                v-model="form.location"
                :label="$t('treesPage.form.location')"
                placeholder="Park Avenue, Block 3"
                prepend-inner-icon="mdi-map-marker"
                variant="outlined"
                density="compact"
                hide-details="auto"
                color="primary"
              />
            </v-col>

            <v-col cols="12" sm="6" md="4">
              <v-text-field
                v-model="form.latitude"
                :label="$t('treesPage.form.latitude')"
                placeholder="16.8661"
                prepend-inner-icon="mdi-crosshairs-gps"
                variant="outlined"
                density="compact"
                type="number"
                hide-details="auto"
                color="primary"
              />
            </v-col>

            <v-col cols="12" sm="6" md="4">
              <v-text-field
                v-model="form.longitude"
                :label="$t('treesPage.form.longitude')"
                placeholder="96.1951"
                prepend-inner-icon="mdi-crosshairs-gps"
                variant="outlined"
                density="compact"
                type="number"
                hide-details="auto"
                color="primary"
              />
            </v-col>

            <v-col cols="12" sm="6" md="4">
              <v-text-field
                v-model="form.height"
                :label="$t('treesPage.height')"
                placeholder="12.5"
                prepend-inner-icon="mdi-arrow-expand-vertical"
                variant="outlined"
                density="compact"
                type="number"
                hide-details="auto"
                color="primary"
              />
            </v-col>

            <v-col cols="12" sm="6" md="4">
              <v-select
                v-model="form.status"
                :label="$t('treesPage.status')"
                prepend-inner-icon="mdi-information"
                variant="outlined"
                density="compact"
                :items="statusItems"
                :rules="[rules.required]"
                hide-details="auto"
                color="primary"
              />
            </v-col>

            <v-col cols="12" sm="6" md="4">
              <v-select
                v-model="form.healthStatus"
                :label="$t('treesPage.health')"
                prepend-inner-icon="mdi-heart-pulse"
                variant="outlined"
                density="compact"
                :items="healthItems"
                :rules="[rules.required]"
                hide-details="auto"
                color="primary"
              />
            </v-col>

            <v-col cols="12">
              <v-textarea
                v-model="form.notes"
                :label="$t('treesPage.form.notes')"
                :placeholder="$t('treesPage.form.notesPlaceholder')"
                prepend-inner-icon="mdi-note-text"
                variant="outlined"
                density="compact"
                rows="3"
                hide-details="auto"
                color="primary"
              />
            </v-col>
          </v-row>

          <v-alert
            v-if="treeStore.error"
            type="error"
            variant="tonal"
            density="compact"
            class="mt-3"
            closable
            rounded="lg"
            @click:close="treeStore.error = null"
          >
            <div class="text-caption">{{ treeStore.error }}</div>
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
          :loading="treeStore.loading"
          :disabled="treeStore.loading"
          class="text-none font-weight-bold"
          elevation="1"
          @click="handleSubmit"
        >
          <v-icon icon="mdi-content-save" start size="16" class="mr-1" />
          {{ isEdit ? $t('common.save') : $t('common.create') }}
        </v-btn>
      </v-card-actions>
    </v-card>

    <!-- Images Section -->
    <v-card v-if="isEdit" elevation="1" rounded="lg" class="mt-4">
      <v-card-title class="d-flex align-center py-3">
        <v-icon icon="mdi-image-multiple" color="primary" size="20" class="mr-2" />
        <span class="text-h6 font-weight-bold text-primary">{{ $t('treesPage.form.treeImages') }}</span>
      </v-card-title>

      <v-card-text>
        <!-- Upload Area -->
        <v-sheet
          class="d-flex flex-column align-center justify-center pa-6 mb-4 cursor-pointer border-md border-dashed rounded-lg border-primary bg-primary-lighten-5"
          @click="triggerFileInput"
        >
          <v-icon icon="mdi-cloud-upload" color="primary" size="36" />
          <p class="text-body-2 text-primary mt-2 mb-0">{{ $t('treesPage.form.clickToUpload') }}</p>
          <p class="text-caption text-medium-emphasis">{{ $t('treesPage.form.uploadHint') }}</p>
          <input
            ref="fileInput"
            type="file"
            accept="image/*"
            multiple
            class="d-none"
            @change="onFilesSelected"
          />
        </v-sheet>

        <!-- Image Previews -->
        <v-row v-if="previewUrls.length" dense>
          <v-col
            v-for="(preview, index) in previewUrls"
            :key="preview.id || preview.name"
            cols="6"
            sm="4"
            md="3"
            lg="2"
          >
            <v-card rounded="lg" elevation="1" class="position-relative">
              <v-img
                :src="preview.url"
                :alt="preview.name"
                aspect-ratio="1"
                cover
                rounded="lg"
              />
              <v-btn
                icon="mdi-close"
                size="x-small"
                color="error"
                variant="flat"
                class="position-absolute"
                style="top: 4px; right: 4px; z-index: 1;"
                density="compact"
                @click="preview.isNew ? removePreview(index) : deleteImage(preview.id)"
              />
              <v-chip
                v-if="preview.isNew"
                size="x-small"
                color="info"
                variant="flat"
                class="position-absolute"
                style="top: 4px; left: 4px; z-index: 1;"
              >
                New
              </v-chip>
            </v-card>
          </v-col>
        </v-row>
      </v-card-text>

      <v-card-actions v-if="isEdit && selectedFiles.length" class="justify-end pa-4 pt-0">
        <v-btn
          color="primary"
          size="small"
          :loading="treeStore.loading"
          :disabled="treeStore.loading"
          class="text-none font-weight-bold"
          elevation="1"
          @click="uploadImages"
        >
          <v-icon icon="mdi-upload" start size="16" class="mr-1" />
          {{ $t('treesPage.form.uploadNImages', { n: selectedFiles.length }) }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-container>
</template>
