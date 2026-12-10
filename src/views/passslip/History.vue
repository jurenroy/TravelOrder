<template>
  <div class="container-fluid">
    <h3 class="mb-4">History</h3>

    <div class="card">
      <div class="card-body">
        <div class="row mb-3">
          <div class="col-md-4">
            <input
              class="form-control"
              placeholder="Search Student"
              v-model="search"
            />
          </div>

          <div class="col-md-3">
            <select class="form-select" v-model="status">
              <option value="">All Status</option>
              <option>pending</option>
              <option>approved</option>
              <option>out</option>
              <option>returned</option>
            </select>
          </div>

          <div class="col-md-2">
            <button class="btn btn-primary w-100" @click="loadHistory">
              Search
            </button>
          </div>
        </div>
        <div v-if="mawala" class="outer">
          <div
            class="scrollable-table"
            @scroll.passive="handleScroll"
            ref="scrollContainer"
          >
            <table class="table table-bordered">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Purpose</th>
                  <th>Destination</th>
                  <th>Status</th>
                  <th>Departure</th>
                  <th>Arrival</th>
                </tr>
              </thead>

              <tbody>
                <tr v-for="item in history" :key="item.id">
                  <td>{{ item.student_name }}</td>
                  <td>{{ item.purpose }}</td>
                  <td>{{ item.destination }}</td>
                  <td>{{ item.status }}</td>
                  <td>{{ item.departure_time }}</td>
                  <td>{{ item.arrival_time }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import passslipService from "@/services/passslip";

export default {
  data() {
    return {
      search: "",
      status: "",
      history: [],
    };
  },

  methods: {
    loadHistory() {
      passslipService
        .history({
          search: this.search,
          status: this.status,
        })

        .then((res) => {
          this.history = res.data;
        });
    },
  },

  mounted() {
    this.loadHistory();
  },
};
</script>
