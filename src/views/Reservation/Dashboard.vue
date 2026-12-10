<template>
  <div class="title">
    <div style="text-align: center;">
      <p class="headerzz">
        Reservation Approvals
      </p>
    </div>
  </div>

  <!-- TABLE -->

  <Table
    v-if="!showForm"
    ref="table"
    @edit-report="openEditForm"
  />

  
</template>

<script>
import Table from "./Table.vue";

export default {
  name: "Dash",

  components: {
    Table,
  },

  data() {
    return {
      
    };
  },

  methods: {
  }
}
</script>

<style scoped></style>
