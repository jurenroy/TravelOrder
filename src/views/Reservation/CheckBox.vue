<template>
  <span class="cb" :class="{ on: checked }">
    <svg v-if="checked" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.4l2.8 2.8L10.2 3" /></svg>
  </span>
</template>

<script>
export default {
  name: 'CheckBox',
  props: { checked: { type: Boolean, default: false } }
}
</script>

<style scoped>
.cb {
  display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
  width: 18px; height: 18px; border: 1px solid #111; background: #fff;
}
.cb svg { width: 14px; height: 14px; fill: none; stroke: #111; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
</style>
