<template>
  <div>
    <h3>Leave Summary</h3>

    <table class="history-table">
      <thead style="z-index: 0;">
        <tr>
          <th>User ID</th>
          <th>Total</th>
          <th>Breakdown</th>
        </tr>
      </thead>

      <tbody>
        <tr v-for="item in summary" :key="item.user_id">
          
          <!-- USER ID -->
          <td>
            {{ getUserName(item.user_id) }}
          </td>

          <!-- TOTAL -->
          <td>
            {{ item.total }}
          </td>

          <!-- BREAKDOWN -->
          <td>
            <div
              v-for="(b, index) in item.breakdown"
              :key="index"
              class="breakdown-line"
            >
              {{ b.leave_category_id }}: {{ b.balance }}
            </div>
          </td>

        </tr>
      </tbody>
    </table>
  </div>
</template>
<script>
import { API_BASE_URL } from '@/config';
import { useAuthStore } from '../../store/auth';
export default {
  data() {
    const authStore = useAuthStore();
    return {
      summary: [],
      names: [],
      nameId: authStore.name_id,
    };
  },

  methods: {
    async fetchSummary() {
      try {
        const res = await fetch(`${API_BASE_URL}/leave-benefits/balance/`);
        const json = await res.json();

        this.summary = json.data;
      } catch (err) {
        console.error("Failed to load summary:", err);
      }
    },
    async fetchNames() {
      const res = await fetch(`${API_BASE_URL}/get_names_json`);
      const json = await res.json();
      this.names = json;
    },
    getUserName(userId) {
      const user = this.names.find(n => n.name_id === userId);

      if (!user) return "UNKNOWN USER";

      const fullName =
        `${user.first_name} ${user.middle_init} ${user.last_name}`
          .toUpperCase();

      return fullName;
    }
  },

  mounted() {
    this.fetchSummary();
    this.fetchNames();
  }
};
</script>
<style>
.breakdown-line {
  font-size: 13px;
  padding: 2px 0;
  color: #333;
}

.history-table {
  width: 100%;
  border-collapse: collapse;
}

.history-table th,
.history-table td {
  border: 1px solid #ddd;
  padding: 10px;
  vertical-align: top;
}
</style>