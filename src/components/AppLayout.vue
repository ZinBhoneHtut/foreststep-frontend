<template>
  <div class="app-layout">
    <Sidebar />
    <div class="main-content">
      <Navbar />
      <main class="page-content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import Sidebar from './Sidebar.vue'
import Navbar from './Navbar.vue'
</script>

<style scoped>
.app-layout {
  display: flex;
  min-height: 100vh;
  background: #f0fdf4;
}
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-left: 260px;
}
.page-content {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}
</style>
