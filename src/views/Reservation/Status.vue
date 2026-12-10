<template>
  <span class="badge" :class="'badge-' + status">{{ status }}</span>
</template>

<script>
export default {
  name: 'StatusBadge',
  props: { status: { type: String, required: true } }
}
</script>

<style scoped>
.badge { display: inline-block; padding: 4px 11px; border-radius: 20px; font-size: 11.5px; font-weight: 700; text-transform: capitalize; }
.badge-pending  { background: #FCEFD1; color: #8A6116; }
.badge-approved { background: #DDEFE1; color: #1B4332; }
.badge-rejected { background: #F6DCD8; color: #A23B2E; }
.badge-archived { background: #E6E6E6; color: #555; }
</style>