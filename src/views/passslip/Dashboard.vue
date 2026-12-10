<template>
  <div class="title">
    <div class="navigationz">
      <p class="headerzz">Pass Slip</p>
      <button class="add-button" @click="toggleForm">
        {{ isVisible ? "Close Form" : "Add Form" }}
      </button>
      <button class="add-button" @click="toggleScanner" v-if="nameId == 97 || nameId == 49">
        {{ isVisible ? "Close QR Scanner" : "Scan QR Code" }}
      </button>
    </div>
  </div>
  <tablez class="tablex" v-if="!isVisible && !scannerModal" />
  <addforms class="formz" v-if="isVisible" @created="toggleForm" />
  <Scanner
    class="formz"
    v-if="scannerModal"
    @created="toggleScanner"
    @close="toggleScanner"
  />
</template>

<script setup>
import { useAuthStore } from '@/store/auth';

import tablez from "./Table.vue";
import addforms from "./Form.vue";
import Scanner from "./Scanner.vue";
const authStore = useAuthStore()
const nameId = authStore.name_id
</script>

<script>


import { ref } from "vue";
const isVisible = ref(false);
const scannerModal = ref(false);

// visible sa  Add form
const toggleForm = () => {
  isVisible.value = !isVisible.value;
};
const toggleScanner = () => {
  scannerModal.value = !scannerModal.value;
};
</script>

<style></style>
