<template>
  <div class="leave-card">
    <h4>{{ item.leave_category_id }}</h4>
    <h2>{{ item.balance }}</h2>
  </div>
</template>

<script>
export default {
  props: ["item"],
};
</script>

<style scoped>
.leave-card {
  background: linear-gradient(145deg, #e9e9e9, #ffffff);
  border: 1px solid rgba(255, 215, 0, 0.3);
  color: rgb(0, 0, 0);
  padding: 10px;
  border-radius: 14px;
  box-shadow: 0 0 15px rgba(255, 215, 0, 0.1);
  transition: 0.3s;
}

.leave-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 0 25px rgba(255, 215, 0, 0.25);
}
</style>