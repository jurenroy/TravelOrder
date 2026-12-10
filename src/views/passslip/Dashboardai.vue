<template>
  <div class="container-fluid">
    <h3 class="mb-4">Pass Slip Dashboard</h3>

    <DashboardCards :summary="summary" />

    <div class="card mt-4">
      <div class="card-header">Today's Pass Slips</div>

      <div class="card-body table-responsive">
        <table class="table table-bordered table-hover">
          <thead class="table-light">
            <tr>
              <th>Student</th>
              <th>Purpose</th>
              <th>Destination</th>
              <th>Departure</th>
              <th>Arrival</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="item in records" :key="item.id">
              <td>{{ item.student_name }}</td>
              <td>{{ item.purpose }}</td>
              <td>{{ item.destination }}</td>
              <td>{{ item.departure_time }}</td>
              <td>{{ item.arrival_time }}</td>

              <td>
                <span class="badge" :class="badge(item.status)">
                  {{ item.status }}
                </span>
              </td>
            </tr>

            <tr v-if="records.length == 0">
              <td colspan="6" class="text-center">No records found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script>
import DashboardCards from "@/components/passslip/DashboardCards.vue";
import passslipService from "@/services/passslip";

export default {
  components: {
    DashboardCards,
  },

  data() {
    return {
      summary: {
        pending: 0,
        approved: 0,
        out: 0,
        returned: 0,
      },

      records: [],
    };
  },

  methods: {
    loadDashboard() {
      passslipService
        .dashboard()

        .then((res) => {
          this.summary = res.data.summary;
          this.records = res.data.records;
        });
    },

    badge(status) {
      switch (status) {
        case "pending":
          return "bg-warning";

        case "approved":
          return "bg-primary";

        case "out":
          return "bg-danger";

        case "returned":
          return "bg-success";

        default:
          return "bg-secondary";
      }
    },
  },

  mounted() {
    this.loadDashboard();
  },
};
</script>
