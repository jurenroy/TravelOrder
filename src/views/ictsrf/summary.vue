
<template>
  <div class="summary-container">

    <div class="header">
      <div>
        <h2>ICT Service Summary</h2>
        <p>ICT Service Requests Accomplishment Report</p>
      </div>

      <select v-model="year" @change="getServiceSummary">
        <option value="2025">2025</option>
        <option value="2026">2026</option>
        <option value="2027">2027</option>
      </select>
    </div>

    <div v-if="loading" class="loading">
      Loading ICT Service Summary...
    </div>

    <div v-else-if="summaryData">

      <!-- Overview Cards -->
      <div class="overview-grid">

        <div class="summary-card total">
          <span>Total Requests</span>
          <h2>{{ overview.total_requests }}</h2>
        </div>

        <div class="summary-card completed">
          <span>Completed</span>
          <h2>{{ overview.completed }}</h2>
        </div>

        <div class="summary-card ongoing">
          <span>Ongoing</span>
          <h2>{{ overview.ongoing }}</h2>
        </div>

        <div class="summary-card pending">
          <span>Pending</span>
          <h2>{{ overview.pending }}</h2>
        </div>

        <div class="summary-card disapproved">
          <span>Disapproved</span>
          <h2>{{ overview.disapproved }}</h2>
        </div>

        <div class="summary-card feedback">
          <span>Missing Feedback</span>
          <h2>{{ overview.missing_feedback }}</h2>
        </div>

      </div>

      <!-- Narrative Summary -->
      <div class="content-card">
        <h3>Accomplishment Summary</h3>
        <p>{{ summaryData.summary }}</p>
      </div>

      <!-- Breakdown -->
      <div class="breakdown-grid">

        <!-- Service Type -->
        <div class="content-card">
          <h3>Requests by Service Type</h3>

          <div
            v-for="(count, type) in breakdown.by_service_type"
            :key="type"
            class="breakdown-item"
          >
            <div class="breakdown-label">
              <span>{{ type }}</span>
              <strong>{{ count }}</strong>
            </div>

            <div class="progress-track">
              <div
                class="progress-fill blue"
                :style="{ width: getPercentage(count) + '%' }"
              ></div>
            </div>
          </div>
        </div>

        <!-- Division -->
        <div class="content-card">
          <h3>Requests by Division</h3>

          <div
  v-for="(count, division) in breakdown.by_division"
  :key="division"
  class="breakdown-item"
>
  <div class="breakdown-label">
    <span>{{ getDivisionName(division) }}</span>
    <strong>{{ count }}</strong>
  </div>

  <div class="progress-track">
    <div
      class="progress-fill green"
      :style="{ width: getPercentage(count) + '%' }"
    ></div>
  </div>
</div>
        </div>

      </div>

      <!-- Status Breakdown -->
      <div class="content-card">
        <h3>Requests by Status</h3>

        <div class="status-grid">
          <div
            v-for="(count, status) in breakdown.by_status"
            :key="status"
            class="status-item"
          >
            <span>{{ status }}</span>
            <h2>{{ count }}</h2>
          </div>
        </div>
      </div>

    </div>

    <div v-else class="error-message">
      Unable to load ICT Service Summary.
    </div>

  </div>
</template>

<script>
import axios from 'axios';

export default {
  name: 'ICTServiceSummary',

  data() {
    return {
      loading: false,
      year: 2025,
      summaryData: null,
      divisionNames: {
          1: 'MMD',
          2: 'FAD',
          3: 'GD',
          4: 'MSESDD',
          5: 'ORD'
        },

      overview: {
        total_requests: 0,
        completed: 0,
        ongoing: 0,
        pending: 0,
        disapproved: 0,
        missing_feedback: 0
      },

      breakdown: {
        by_service_type: {},
        by_division: {},
        by_status: {}
      }
    };
  },

  mounted() {
    this.getServiceSummary();
  },

  methods: {
getDivisionName(divisionId) {
  return this.divisionNames[divisionId] || `Unknown Division (${divisionId})`;
},
    async getServiceSummary() {
      this.loading = true;

      try {
        const response = await axios.get(
          'http://202.137.117.84:8011/services/summary',
          {
            params: {
              year: this.year
            }
          }
        );

        this.summaryData = response.data;
        this.overview = response.data.overview;
        this.breakdown = response.data.breakdown;

      } catch (error) {
        console.error('Summary API Error:', error);
        this.summaryData = null;

      } finally {
        this.loading = false;
      }
    },

    getPercentage(count) {
      const total = this.overview.total_requests;

      if (!total) return 0;

      return ((count / total) * 100).toFixed(1);
    }

  }
};
</script>

<style scoped>
.summary-container {
  padding: 25px;
  background: #f5f7fb;
  min-height: 100vh;
  color: #263445;
  font-family: Arial, sans-serif;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
  gap: 15px;
}

.header h2 {
  margin: 0;
  font-size: 25px;
  font-weight: 700;
}

.header p {
  color: #7b8794;
  margin: 6px 0 0;
  font-size: 14px;
}

.header select {
  padding: 10px 15px;
  border: 1px solid #dce2ea;
  border-radius: 8px;
  background: white;
  font-size: 14px;
  outline: none;
}

.overview-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 15px;
  margin-bottom: 20px;
}

.summary-card {
  background: white;
  padding: 20px;
  border-radius: 12px;
  border: 1px solid #e9edf3;
  box-shadow: 0 2px 8px rgba(0,0,0,0.03);
  border-top: 4px solid #64748b;
}

.summary-card span {
  color: #7b8794;
  font-size: 13px;
  font-weight: 600;
}

.summary-card h2 {
  font-size: 30px;
  margin: 12px 0 0;
  font-weight: 700;
}

.total {
  border-top-color: #334155;
}

.completed {
  border-top-color: #16a34a;
}

.completed h2 {
  color: #16a34a;
}

.ongoing {
  border-top-color: #2563eb;
}

.ongoing h2 {
  color: #2563eb;
}

.pending {
  border-top-color: #d97706;
}

.pending h2 {
  color: #d97706;
}

.disapproved {
  border-top-color: #dc2626;
}

.disapproved h2 {
  color: #dc2626;
}

.feedback {
  border-top-color: #64748b;
}

.content-card {
  background: white;
  padding: 22px;
  border-radius: 12px;
  border: 1px solid #e9edf3;
  box-shadow: 0 2px 8px rgba(0,0,0,0.03);
  margin-bottom: 20px;
}

.content-card h3 {
  margin: 0 0 20px;
  font-size: 17px;
  font-weight: 700;
}

.content-card p {
  color: #596579;
  line-height: 1.8;
  font-size: 14px;
  margin: 0;
}

.breakdown-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.breakdown-item {
  margin-bottom: 20px;
}

.breakdown-label {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 8px;
  font-size: 13px;
  color: #596579;
}

.breakdown-label span {
  overflow-wrap: anywhere;
}

.breakdown-label strong {
  color: #263445;
}

.progress-track {
  height: 9px;
  background: #edf0f5;
  border-radius: 20px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 20px;
  transition: width 0.4s ease;
}

.blue {
  background: #2563eb;
}

.green {
  background: #16a34a;
}

.status-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 15px;
}

.status-item {
  padding: 18px;
  background: #f5f7fb;
  border-radius: 10px;
}

.status-item span {
  font-size: 13px;
  color: #7b8794;
}

.status-item h2 {
  margin: 10px 0 0;
  font-size: 25px;
}

.loading {
  padding: 60px;
  text-align: center;
  color: #64748b;
}

.error-message {
  padding: 20px;
  background: #fee2e2;
  color: #991b1b;
  border-radius: 8px;
}

@media (max-width: 1100px) {
  .overview-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .summary-container {
    padding: 15px;
  }

  .overview-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .breakdown-grid {
    grid-template-columns: 1fr;
  }

  .status-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 450px) {
  .header {
    align-items: flex-start;
    flex-direction: column;
  }

  .overview-grid {
    grid-template-columns: 1fr 1fr;
    gap: 10px;
  }

  .summary-card {
    padding: 15px;
  }

  .summary-card h2 {
    font-size: 24px;
  }
}
</style>
