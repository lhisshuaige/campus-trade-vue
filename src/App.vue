<template>
  <el-config-provider :message="{ duration: 1500, max: 3 }">
    <NavBar />
    <main class="page-container">
      <router-view />
    </main>
  </el-config-provider>
</template>

<script setup>
import NavBar from './layout/NavBar.vue'
</script>
