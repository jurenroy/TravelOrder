<template>
  <span class="status-badge" :class="statusClass">
    {{ status }}
  </span>
</template>

<script>
export default {
  name: "StatusBadge",

  props: {
    status: {
      type: String,

      default: "Incomplete",
    },
  },

  computed: {
    statusClass() {
      return this.status === "Complete" ? "complete" : "incomplete";
    },
  },
};
</script>

<style scoped>
.status-badge {
  display: inline-block;

  padding: 5px 12px;

  border-radius: 20px;

  font-size: 13px;

  font-weight: bold;
}

.complete {
  background: #d1e7dd;

  color: #0f5132;

  border: 1px solid #badbcc;
}

.incomplete {
  background: #f8d7da;

  color: #842029;

  border: 1px solid #f5c2c7;
}
</style>
