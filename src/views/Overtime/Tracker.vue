<template>
  <div class="overtime-page">
    <!-- =========================================================
             HEADER
        ========================================================== -->

    <div class="page-header">
      <div>
        <h2>Overtime Management</h2>

        <p>Overtime RSO and Employee Overtime Tracker</p>
      </div>
    </div>

    <!-- =========================================================
             FILTERS
        ========================================================== -->

    <div class="filter-card">
      <div class="filter-group">
        <label> Month </label>

        <select v-model="selectedMonth" @change="changePeriod">
          <option
            v-for="month in months"
            :key="month.value"
            :value="month.value"
          >
            {{ month.label }}
          </option>
        </select>
      </div>

      <div class="filter-group">
        <label> Year </label>

        <select v-model="selectedYear" @change="changePeriod">
          <option v-for="year in years" :key="year" :value="year">
            {{ year }}
          </option>
        </select>
      </div>

      <div class="filter-group button-group">
        <button
          class="btn btn-primary"
          @click="loadOvertimeData"
          :disabled="loading"
        >
          <span v-if="loading"> Loading... </span>

          <span v-else> Load Overtime </span>
        </button>
      </div>
    </div>

    <!-- =========================================================
             ERROR
        ========================================================== -->

    <div v-if="error" class="alert alert-danger">
      {{ error }}
    </div>

    <!-- =========================================================
             SUMMARY
        ========================================================== -->

    <!-- <div class="summary-grid">

            <div class="summary-card">

                <div class="summary-label">
                    Total Overtime RSO
                </div>

                <div class="summary-value">
                    {{ totalRsos }}
                </div>

            </div>


            <div class="summary-card">

                <div class="summary-label">
                    Employees
                </div>

                <div class="summary-value">
                    {{ overtimeEmployees.length }}
                </div>

            </div>


            <div class="summary-card">

                <div class="summary-label">
                    Total Overtime
                </div>

                <div class="summary-value overtime-total">

                    {{ totalOvertimeTime }}

                    <small>
                        ({{ totalOvertimeMinutes }} minutes)
                    </small>

                </div>

            </div>

        </div> -->

    <!-- =========================================================
             LEFT / RIGHT CONTENT
        ========================================================== -->

    <div class="outer">
      <div class="scrollable-table">
        <div class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th class="expand-column"></th>

                <th>Employee</th>

                <th>Name ID</th>

                <th>Bio ID</th>

                <th>RSO Days</th>

                <th>Overtime</th>

                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              <template
                v-for="employee in overtimeEmployees"
                :key="employee.employee_id"
              >
                <!-- =================================
                                     EMPLOYEE ROW
                                ================================== -->

                <tr>
                  <td>
                    <button
                      class="expand-btn"
                      @click="toggleEmployee(employee.employee_id)"
                    >
                      {{ isEmployeeExpanded(employee.employee_id) ? "−" : "+" }}
                    </button>
                  </td>

                  <td>
                    <strong>
                      {{ getEmployeeName(employee) }}
                    </strong>

                    <div class="employee-name">
                      {{ employee.employee?.first_name }}

                      {{ employee.employee?.middle_init }}

                      {{ employee.employee?.last_name }}
                    </div>
                  </td>

                  <td>
                    {{ employee.name_id }}
                  </td>

                  <td>
                    {{ employee.bio_id }}
                  </td>

                  <td>
                    {{ employee.days?.length || 0 }}
                  </td>

                  <!-- =================================
                                         OVERTIME
                                    ================================== -->

                  <td>
                    <div class="time-display">
                      <strong class="overtime-hours">
                        {{ getEmployeeOvertimeTime(employee) }}
                      </strong>

                      <small>
                        {{ getEmployeeOvertimeMinutes(employee) }}
                        minutes
                      </small>
                    </div>
                  </td>

                  <td>
                    <span
                      :class="
                        getEmployeeOvertimeMinutes(employee) > 0
                          ? 'status-paid'
                          : 'status-none'
                      "
                    >
                      {{
                        getEmployeeOvertimeMinutes(employee) > 0
                          ? "PAID OVERTIME"
                          : "NO OVERTIME"
                      }}
                    </span>
                  </td>
                </tr>

                <!-- =================================
                                     DAILY DETAILS
                                ================================== -->

                <tr
                  v-if="isEmployeeExpanded(employee.employee_id)"
                  class="details-row"
                >
                  <td colspan="7">
                    <div class="details-container">
                      <div class="details-header">
                        <div>
                          <h4>Daily Overtime Details</h4>

                          <span>
                            {{ getEmployeeName(employee) }}
                          </span>
                        </div>

                        <div class="employee-total-box">
                          <span> Total Overtime </span>

                          <strong>
                            {{ getEmployeeOvertimeTime(employee) }}
                          </strong>

                          <small>
                            {{ getEmployeeOvertimeMinutes(employee) }}
                            total minutes
                          </small>
                        </div>
                      </div>

                      <div class="table-wrapper">
                        <table class="nested-table">
                          <thead>
                            <tr>
                              <th>Date</th>

                              <th>Day</th>

                              <th>RSO</th>

                              <th>Required</th>

                              <th>Rendered</th>

                              <th>Overtime</th>

                              <th>Reason</th>

                              <th>Status</th>
                            </tr>
                          </thead>

                          <tbody>
                            <tr
                              v-for="day in employee.days"
                              :key="employee.employee_id + '-' + day.date"
                            >
                              <!-- DATE -->

                              <td>
                                {{ formatDate(day.date) }}
                              </td>

                              <!-- DAY -->

                              <td>
                                {{ day.day }}
                              </td>

                              <!-- RSO -->

                              <td>
                                <div
                                  v-for="rso in day.rsos || []"
                                  :key="rso.rso_id || rso.rso_number"
                                  class="rso-item"
                                >
                                  <strong>
                                    {{ rso.rso_number }}
                                  </strong>

                                  <small>
                                    {{ formatDate(rso.rso_from) }}

                                    -

                                    {{ formatDate(rso.rso_to) }}
                                  </small>
                                </div>
                              </td>

                              <!-- REQUIRED -->

                              <td>
                                {{
                                  formatTimeFromParts(
                                    day.required_hours,
                                    day.required_minutes,
                                    day.required_total_minutes,
                                  )
                                }}
                              </td>

                              <!-- RENDERED -->

                              <td>
                                <div class="daily-time">
                                  <strong>
                                    {{
                                      day.rendered_time ||
                                      formatTimeFromParts(
                                        day.rendered_hours,
                                        day.rendered_minutes,
                                        day.rendered_total_minutes,
                                      )
                                    }}
                                  </strong>

                                  <small>
                                    {{
                                      Number(day.rendered_total_minutes || 0)
                                    }}
                                    minutes
                                  </small>

                                  <!-- Attendance -->

                                  <div
                                    v-if="
                                      day.timestamps && day.timestamps.length
                                    "
                                    class="timestamp-list"
                                  >
                                    <span
                                      v-for="timestamp in day.timestamps"
                                      :key="timestamp"
                                    >
                                      {{ formatTime(timestamp) }}
                                    </span>
                                  </div>
                                </div>
                              </td>

                              <!-- OVERTIME -->

                              <td>
                                <div class="daily-time overtime-cell">
                                  <strong class="overtime-hours">
                                    {{
                                      day.overtime_time ||
                                      formatTimeFromParts(
                                        day.overtime_hours,
                                        day.overtime_minutes,
                                        day.overtime_total_minutes,
                                      )
                                    }}
                                  </strong>

                                  <small>
                                    {{
                                      Number(day.overtime_total_minutes || 0)
                                    }}
                                    minutes
                                  </small>
                                </div>
                              </td>

                              <!-- REASON -->

                              <td>
                                <span
                                  v-if="day.overtime_reason"
                                  class="reason-badge"
                                >
                                  {{ day.overtime_reason }}
                                </span>

                                <span v-else class="text-muted"> — </span>
                              </td>

                              <!-- STATUS -->

                              <td>
                                <span
                                  :class="
                                    Number(
                                      day.overtime_total_minutes ||
                                        day.overtime_minutes ||
                                        0,
                                    ) > 0
                                      ? 'status-paid'
                                      : 'status-none'
                                  "
                                >
                                  {{ day.status }}
                                </span>
                              </td>
                            </tr>

                            <tr
                              v-if="
                                !employee.days || employee.days.length === 0
                              "
                            >
                              <td colspan="8" class="empty">
                                No RSO dates found.
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </td>
                </tr>
              </template>

              <tr v-if="!loadingOvertime && overtimeEmployees.length === 0">
                <td colspan="7" class="empty">
                  No employee overtime records found.
                </td>
              </tr>

              <tr v-if="loadingOvertime">
                <td colspan="7" class="loading-cell">
                  Loading employee overtime...
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- =========================================================
             RSO MODAL
             VERY HIGH Z-INDEX
        ========================================================== -->

    <div v-if="selectedRso" class="modal-overlay" @click.self="closeRso">
      <div class="modal">
        <div class="modal-header">
          <div>
            <h3>RSO Details</h3>

            <small> Authority to Render Overtime Work </small>
          </div>

          <button class="close-btn" @click="closeRso">×</button>
        </div>

        <div class="modal-body">
          <!-- RSO BASIC INFORMATION -->

          <div class="detail-grid">
            <div>
              <label> RSO ID </label>

              <strong>
                {{ selectedRso.rso_id || "—" }}
              </strong>
            </div>

            <div>
              <label> RSO Number </label>

              <strong>
                {{ selectedRso.rso_number || "—" }}
              </strong>
            </div>

            <div>
              <label> Start Date </label>

              <strong>
                {{ formatDate(selectedRso.rso_from) }}
              </strong>
            </div>

            <div>
              <label> End Date </label>

              <strong>
                {{ formatDate(selectedRso.rso_to) }}
              </strong>
            </div>
          </div>

          <!-- EMPLOYEES -->

          <div class="detail-section">
            <label> Employees </label>

            <div class="rso-employees">
              {{ selectedRso.rso_name || "—" }}
            </div>
          </div>

          <!-- SUBJECT -->

          <div class="detail-section">
            <label> Subject </label>

            <p>
              {{ selectedRso.rso_subject || "—" }}
            </p>
          </div>

          <!-- ORIGINAL RSO DATA -->

          <div v-if="selectedRso.rso" class="detail-section">
            <label> RSO Information </label>

            <pre class="rso-json">{{
              JSON.stringify(selectedRso.rso, null, 2)
            }}</pre>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";

import { API_BASE_URL } from "@/config";

import { useAuthStore } from "@/store/auth";

export default {
  name: "OvertimeTracker",

  /*
    |--------------------------------------------------------------------------
    | DATA
    |--------------------------------------------------------------------------
    */

  data() {
    const authStore = useAuthStore();

    return {
      /*
            |--------------------------------------------------------------------------
            | AUTH
            |--------------------------------------------------------------------------
            */

      nameId: authStore.name_id,

      /*
            |--------------------------------------------------------------------------
            | FILTER
            |--------------------------------------------------------------------------
            */

      selectedMonth: String(new Date().getMonth() + 1).padStart(2, "0"),

      selectedYear: String(new Date().getFullYear()),

      /*
            |--------------------------------------------------------------------------
            | MONTHS
            |--------------------------------------------------------------------------
            */

      months: [
        {
          value: "01",
          label: "January",
        },

        {
          value: "02",
          label: "February",
        },

        {
          value: "03",
          label: "March",
        },

        {
          value: "04",
          label: "April",
        },

        {
          value: "05",
          label: "May",
        },

        {
          value: "06",
          label: "June",
        },

        {
          value: "07",
          label: "July",
        },

        {
          value: "08",
          label: "August",
        },

        {
          value: "09",
          label: "September",
        },

        {
          value: "10",
          label: "October",
        },

        {
          value: "11",
          label: "November",
        },

        {
          value: "12",
          label: "December",
        },
      ],

      /*
            |--------------------------------------------------------------------------
            | YEARS
            |--------------------------------------------------------------------------
            */

      years: [
        2025,

        2026,

        2027,

        2028,
      ],

      /*
            |--------------------------------------------------------------------------
            | OVERTIME RSO
            |--------------------------------------------------------------------------
            */

      overtimeRsos: [],

      totalRsos: 0,

      /*
            |--------------------------------------------------------------------------
            | EMPLOYEE OVERTIME
            |--------------------------------------------------------------------------
            */

      overtimeEmployees: [],

      /*
            |--------------------------------------------------------------------------
            | LOADING
            |--------------------------------------------------------------------------
            */

      loading: false,

      loadingRsos: false,

      loadingOvertime: false,

      /*
            |--------------------------------------------------------------------------
            | ERROR
            |--------------------------------------------------------------------------
            */

      error: null,

      /*
            |--------------------------------------------------------------------------
            | EXPANDED EMPLOYEES
            |--------------------------------------------------------------------------
            */

      expandedEmployees: [],

      /*
            |--------------------------------------------------------------------------
            | SELECTED RSO
            |--------------------------------------------------------------------------
            */

      selectedRso: null,
    };
  },

  /*
    |--------------------------------------------------------------------------
    | COMPUTED
    |--------------------------------------------------------------------------
    */

  computed: {
    /*
        |--------------------------------------------------------------------------
        | TOTAL OVERTIME MINUTES
        |--------------------------------------------------------------------------
        |
        | Prefer backend total minutes.
        |
        | This avoids floating-point problems such as:
        |
        | 3.616666
        |
        | Instead:
        |
        | 217 minutes
        |
        |--------------------------------------------------------------------------
        */

    totalOvertimeMinutes() {
      return this.overtimeEmployees.reduce((total, employee) => {
        return total + this.getEmployeeOvertimeMinutes(employee);
      }, 0);
    },

    /*
        |--------------------------------------------------------------------------
        | TOTAL OVERTIME DISPLAY
        |--------------------------------------------------------------------------
        |
        | Example:
        |
        | 217 minutes
        |
        | becomes:
        |
        | 3 hours 37 minutes
        |--------------------------------------------------------------------------
        */

    totalOvertimeTime() {
      return this.formatTimeFromTotalMinutes(this.totalOvertimeMinutes);
    },
  },

  /*
    |--------------------------------------------------------------------------
    | MOUNTED
    |--------------------------------------------------------------------------
    */

  async mounted() {
    await this.loadOvertimeData();
  },

  /*
    |--------------------------------------------------------------------------
    | METHODS
    |--------------------------------------------------------------------------
    */

  methods: {
    /*
        |--------------------------------------------------------------------------
        | LOAD ALL DATA
        |--------------------------------------------------------------------------
        */

    async loadOvertimeData() {
      this.loading = true;

      this.error = null;

      try {
        await Promise.all([this.getOvertimeTracker(), this.getOvertimeRsos()]);
      } catch (error) {
        console.error("Failed to load overtime data:", error);

        this.error =
          error?.response?.data?.message || "Unable to load overtime data.";
      } finally {
        this.loading = false;
      }
    },

    /*
        |--------------------------------------------------------------------------
        | GET OVERTIME TRACKER
        |--------------------------------------------------------------------------
        */

    async getOvertimeTracker() {
      this.loadingOvertime = true;

      try {
        const response = await axios.get(
          `${API_BASE_URL}/overtime-tracker/${this.nameId}/${this.selectedMonth}/${this.selectedYear}/1`,
        );

        console.log("Overtime Tracker Response:", response.data);

        this.overtimeEmployees = response.data?.employees || [];

        return response.data;
      } catch (error) {
        console.error("Overtime Tracker Error:", error);

        throw error;
      } finally {
        this.loadingOvertime = false;
      }
    },

    /*
        |--------------------------------------------------------------------------
        | GET OVERTIME RSOs
        |--------------------------------------------------------------------------
        */

    async getOvertimeRsos() {
      this.loadingRsos = true;

      try {
        const response = await axios.get(
          `${API_BASE_URL}/overtime-rso/${this.selectedMonth}/${this.selectedYear}`,
        );

        console.log("Overtime RSO Response:", response.data);

        this.overtimeRsos = response.data?.rsos || [];

        this.totalRsos = response.data?.total_rsos ?? this.overtimeRsos.length;

        return response.data;
      } catch (error) {
        console.error("Overtime RSO Error:", error);

        throw error;
      } finally {
        this.loadingRsos = false;
      }
    },

    /*
        |--------------------------------------------------------------------------
        | CHANGE PERIOD
        |--------------------------------------------------------------------------
        */

    async changePeriod() {
      this.expandedEmployees = [];

      this.selectedRso = null;

      await this.loadOvertimeData();
    },

    /*
        |--------------------------------------------------------------------------
        | TOGGLE EMPLOYEE
        |--------------------------------------------------------------------------
        */

    toggleEmployee(employeeId) {
      const index = this.expandedEmployees.indexOf(employeeId);

      if (index === -1) {
        this.expandedEmployees.push(employeeId);
      } else {
        this.expandedEmployees.splice(index, 1);
      }
    },

    /*
        |--------------------------------------------------------------------------
        | CHECK EXPANDED
        |--------------------------------------------------------------------------
        */

    isEmployeeExpanded(employeeId) {
      return this.expandedEmployees.includes(employeeId);
    },

    /*
        |--------------------------------------------------------------------------
        | VIEW RSO
        |--------------------------------------------------------------------------
        */

    viewRso(rso) {
      this.selectedRso = rso;

      /*
            | Make sure modal is visible above
            | everything else.
            */

      document.body.style.overflow = "hidden";
    },

    /*
        |--------------------------------------------------------------------------
        | CLOSE RSO
        |--------------------------------------------------------------------------
        */

    closeRso() {
      this.selectedRso = null;

      document.body.style.overflow = "";
    },

    /*
        |--------------------------------------------------------------------------
        | GET EMPLOYEE NAME
        |--------------------------------------------------------------------------
        */

    getEmployeeName(employee) {
      if (employee?.employee?.fullname) {
        return employee.employee.fullname;
      }

      const firstName = employee?.employee?.first_name || "";

      const middleInit = employee?.employee?.middle_init || "";

      const lastName = employee?.employee?.last_name || "";

      const fullname = [firstName, middleInit, lastName]
        .filter(Boolean)
        .join(" ")
        .trim();

      return fullname || employee?.name_id || "Unknown Employee";
    },

    /*
        |--------------------------------------------------------------------------
        | GET EMPLOYEE OVERTIME MINUTES
        |--------------------------------------------------------------------------
        |
        | Backend gives:
        |
        | total_overtime_total_minutes
        |
        | Prefer this.
        |
        | Fallback to:
        |
        | hours * 60 + minutes
        |--------------------------------------------------------------------------
        */

    getEmployeeOvertimeMinutes(employee) {
      if (!employee) {
        return 0;
      }

      if (
        employee.total_overtime_total_minutes !== undefined &&
        employee.total_overtime_total_minutes !== null
      ) {
        return Number(employee.total_overtime_total_minutes) || 0;
      }

      return (
        Number(employee.total_overtime_hours || 0) * 60 +
        Number(employee.total_overtime_minutes || 0)
      );
    },

    /*
        |--------------------------------------------------------------------------
        | GET EMPLOYEE OVERTIME TIME
        |--------------------------------------------------------------------------
        */

    getEmployeeOvertimeTime(employee) {
      if (employee?.total_overtime_time) {
        return employee.total_overtime_time;
      }

      return this.formatTimeFromTotalMinutes(
        this.getEmployeeOvertimeMinutes(employee),
      );
    },

    /*
        |--------------------------------------------------------------------------
        | FORMAT TOTAL MINUTES
        |--------------------------------------------------------------------------
        |
        | 217
        |
        | =>
        |
        | 3 hours 37 minutes
        |--------------------------------------------------------------------------
        */

    formatTimeFromTotalMinutes(totalMinutes) {
      const total = Math.max(0, Number(totalMinutes) || 0);

      const hours = Math.floor(total / 60);

      const minutes = total % 60;

      return (
        hours +
        " hour" +
        (hours !== 1 ? "s" : "") +
        " " +
        minutes +
        " minute" +
        (minutes !== 1 ? "s" : "")
      );
    },

    /*
        |--------------------------------------------------------------------------
        | FORMAT TIME FROM HOURS/MINUTES
        |--------------------------------------------------------------------------
        */

    formatTimeFromParts(hours, minutes, totalMinutes) {
      /*
            |--------------------------------------------------------------------------
            | Backend total minutes is the most accurate value.
            |--------------------------------------------------------------------------
            */

      if (totalMinutes !== undefined && totalMinutes !== null) {
        return this.formatTimeFromTotalMinutes(totalMinutes);
      }

      const total = (Number(hours) || 0) * 60 + (Number(minutes) || 0);

      return this.formatTimeFromTotalMinutes(total);
    },

    /*
        |--------------------------------------------------------------------------
        | FORMAT DATE
        |--------------------------------------------------------------------------
        */

    formatDate(date) {
      if (!date) {
        return "—";
      }

      const parsedDate = new Date(`${date}T00:00:00`);

      if (isNaN(parsedDate.getTime())) {
        return date;
      }

      return parsedDate.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    },

    /*
        |--------------------------------------------------------------------------
        | FORMAT ATTENDANCE TIMESTAMP
        |--------------------------------------------------------------------------
        */

    formatTime(timestamp) {
      if (!timestamp) {
        return "—";
      }

      const parsed = new Date(timestamp.replace(" ", "T"));

      if (isNaN(parsed.getTime())) {
        return timestamp;
      }

      return parsed.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit",
      });
    },

    /*
        |--------------------------------------------------------------------------
        | FORMAT HOURS
        |--------------------------------------------------------------------------
        |
        | Kept for compatibility.
        |--------------------------------------------------------------------------
        */

    formatHours(hours) {
      if (hours === null || hours === undefined || hours === "") {
        return "0.00";
      }

      return Number(hours).toFixed(2);
    },
  },

  /*
    |--------------------------------------------------------------------------
    | BEFORE UNMOUNT
    |--------------------------------------------------------------------------
    */

  beforeUnmount() {
    document.body.style.overflow = "";
  },
};
</script>

<style scoped>
/*
|--------------------------------------------------------------------------
| PAGE
|--------------------------------------------------------------------------
*/

.overtime-page {
  width: 100%;

  box-sizing: border-box;

  padding: 10px;

  color: #1f2937;

  overflow: hidden;

  display: flex;

  flex-direction: column;
}

/*
|--------------------------------------------------------------------------
| HEADER
|--------------------------------------------------------------------------
*/

.page-header {
  flex: 0 0 auto;

  margin-bottom: 14px;
}

.page-header h2 {
  margin: 0;

  font-size: 26px;

  font-weight: 700;
}

.page-header p {
  margin: 4px 0 0;

  color: #6b7280;

  font-size: 13px;
}

/*
|--------------------------------------------------------------------------
| FILTERS
|--------------------------------------------------------------------------
*/

.filter-card {
  flex: 0 0 auto;

  display: flex;

  align-items: flex-end;

  gap: 14px;

  padding: 5px 8px;

  border-radius: 10px;

  margin-bottom: 4px;
}

.filter-group {
  display: flex;

  flex-direction: column;

  gap: 5px;
}

.filter-group label {
  font-size: 12px;

  font-weight: 600;

  color: #4b5563;
}

.filter-group select {
  min-width: 145px;

  padding: 8px 11px;

  border: 1px solid #d1d5db;

  border-radius: 6px;

  background: white;

  color: #1f2937;
}

.button-group {
  margin-left: auto;
}

/*
|--------------------------------------------------------------------------
| SUMMARY
|--------------------------------------------------------------------------
*/

.summary-grid {
  flex: 0 0 auto;

  display: grid;

  grid-template-columns: repeat(3, 1fr);

  gap: 14px;

  margin-bottom: 14px;
}

.summary-card {
  background: white;

  border-radius: 10px;

  padding: 14px 18px;

  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.summary-label {
  color: #6b7280;

  font-size: 12px;

  margin-bottom: 5px;
}

.summary-value {
  font-size: 22px;

  font-weight: 700;
}

.summary-value small {
  display: block;

  margin-top: 2px;

  font-size: 11px;

  color: #6b7280;

  font-weight: 500;
}

.overtime-total {
  color: #dc2626;
}

/*
|--------------------------------------------------------------------------
| MAIN LEFT / RIGHT GRID
|--------------------------------------------------------------------------
*/

.content-grid {
  flex: 1 1 auto;

  min-height: 0;

  display: grid;

  grid-template-columns:
    minmax(0, 0.9fr)
    minmax(0, 1.4fr);

  gap: 14px;
}

/*
|--------------------------------------------------------------------------
| CARD
|--------------------------------------------------------------------------
*/

.card {
  background: white;

  border-radius: 10px;

  overflow: hidden;

  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);

  min-width: 0;

  min-height: 0;

  display: flex;

  flex-direction: column;
}

.card-header {
  flex: 0 0 auto;

  display: flex;

  justify-content: space-between;

  padding: 14px 18px;

  border-bottom: 1px solid #e5e7eb;
}

.card-header h3 {
  margin: 0 0 3px;

  font-size: 16px;
}

.card-header span {
  color: #6b7280;

  font-size: 12px;
}

/*
|--------------------------------------------------------------------------
| TABLE WRAPPER
|--------------------------------------------------------------------------
*/

.table-wrapper {
  flex: 1 1 auto;

  min-height: 0;

  overflow: auto;
}

/*
|--------------------------------------------------------------------------
| TABLE
|--------------------------------------------------------------------------
*/

.data-table {
  width: 100%;

  border-collapse: collapse;

  min-width: 760px;
}

.data-table th {
  position: sticky;

  top: 0;

  z-index: 5;

  background: #f9fafb;

  color: #6b7280;

  font-size: 11px;

  text-transform: uppercase;

  letter-spacing: 0.03em;

  padding: 11px 12px;

  text-align: left;

  white-space: nowrap;

  border-bottom: 1px solid #e5e7eb;
}

.data-table td {
  padding: 11px 12px;

  border-top: 1px solid #f0f0f0;

  vertical-align: middle;

  font-size: 13px;
}

.data-table tbody tr:hover {
  background: #fafafa;
}

/*
|--------------------------------------------------------------------------
| BUTTONS
|--------------------------------------------------------------------------
*/

.btn {
  border: none;

  border-radius: 6px;

  padding: 8px 13px;

  cursor: pointer;

  font-weight: 600;
}

.btn-primary {
  background: #2563eb;

  color: white;
}

.btn-primary:hover {
  background: #1d4ed8;
}

.btn-primary:disabled {
  opacity: 0.6;

  cursor: not-allowed;
}

.btn-small {
  padding: 6px 11px;

  background: #eef2ff;

  color: #3730a3;
}

.btn-small:hover {
  background: #e0e7ff;
}

/*
|--------------------------------------------------------------------------
| EMPLOYEE
|--------------------------------------------------------------------------
*/

.employee-name {
  color: #6b7280;

  font-size: 11px;

  margin-top: 2px;
}

.employee-badge {
  display: inline-block;

  background: #f3f4f6;

  padding: 4px 7px;

  border-radius: 5px;

  font-size: 11px;
}

/*
|--------------------------------------------------------------------------
| OVERTIME
|--------------------------------------------------------------------------
*/

.overtime-hours {
  color: #dc2626;

  font-weight: 700;
}

.time-display {
  display: flex;

  flex-direction: column;

  gap: 2px;

  white-space: nowrap;
}

.time-display small {
  color: #6b7280;

  font-size: 10px;
}

/*
|--------------------------------------------------------------------------
| STATUS
|--------------------------------------------------------------------------
*/

.status-paid {
  display: inline-block;

  padding: 5px 8px;

  border-radius: 999px;

  background: #dcfce7;

  color: #166534;

  font-size: 10px;

  font-weight: 700;

  white-space: nowrap;
}

.status-none {
  display: inline-block;

  padding: 5px 8px;

  border-radius: 999px;

  background: #f3f4f6;

  color: #6b7280;

  font-size: 10px;

  font-weight: 700;

  white-space: nowrap;
}

.reason-badge {
  display: inline-block;

  padding: 5px 8px;

  background: #fff7ed;

  color: #c2410c;

  border-radius: 5px;

  font-size: 11px;
}

/*
|--------------------------------------------------------------------------
| EXPAND BUTTON
|--------------------------------------------------------------------------
*/

.expand-column {
  width: 42px;
}

.expand-btn {
  width: 27px;

  height: 27px;

  border: 1px solid #d1d5db;

  background: white;

  border-radius: 5px;

  cursor: pointer;

  font-size: 17px;

  line-height: 20px;
}

.expand-btn:hover {
  background: #f3f4f6;
}

/*
|--------------------------------------------------------------------------
| DETAILS ROW
|--------------------------------------------------------------------------
*/

.details-row {
  background: #f8fafc !important;
}

.details-row:hover {
  background: #f8fafc !important;
}

.details-container {
  padding: 12px 15px 15px 35px;
}

.details-header {
  display: flex;

  justify-content: space-between;

  align-items: center;

  gap: 20px;

  margin-bottom: 12px;
}

.details-header h4 {
  margin: 0 0 3px;

  font-size: 15px;
}

.details-header span {
  color: #6b7280;

  font-size: 11px;
}

.employee-total-box {
  display: flex;

  flex-direction: column;

  align-items: flex-end;

  gap: 2px;
}

.employee-total-box span {
  color: #6b7280;

  font-size: 10px;
}

.employee-total-box strong {
  color: #dc2626;

  font-size: 14px;
}

.employee-total-box small {
  color: #6b7280;

  font-size: 10px;
}

/*
|--------------------------------------------------------------------------
| NESTED TABLE
|--------------------------------------------------------------------------
*/

.nested-table {
  width: 100%;

  min-width: 900px;

  border-collapse: collapse;

  background: white;

  border: 1px solid #e5e7eb;
}

.nested-table th {
  position: sticky;

  top: 0;

  z-index: 4;

  background: #f3f4f6;

  padding: 9px;

  font-size: 10px;

  text-align: left;

  white-space: nowrap;
}

.nested-table td {
  padding: 9px;

  border-top: 1px solid #e5e7eb;

  font-size: 12px;

  vertical-align: top;
}

.rso-item {
  display: flex;

  flex-direction: column;

  margin-bottom: 5px;
}

.rso-item small {
  color: #6b7280;
}

.daily-time {
  display: flex;

  flex-direction: column;

  gap: 2px;

  white-space: nowrap;
}

.daily-time small {
  color: #6b7280;

  font-size: 10px;
}

.overtime-cell {
  min-width: 125px;
}

/*
|--------------------------------------------------------------------------
| TIMESTAMP LIST
|--------------------------------------------------------------------------
*/

.timestamp-list {
  display: flex;

  flex-wrap: wrap;

  gap: 3px;

  margin-top: 5px;
}

.timestamp-list span {
  display: inline-block;

  padding: 2px 5px;

  background: #f3f4f6;

  border-radius: 3px;

  color: #4b5563;

  font-size: 9px;
}

/*
|--------------------------------------------------------------------------
| EMPTY / LOADING
|--------------------------------------------------------------------------
*/

.empty {
  text-align: center;

  padding: 30px !important;

  color: #9ca3af;
}

.loading-cell {
  text-align: center;

  padding: 25px !important;

  color: #6b7280;
}

.text-muted {
  color: #9ca3af;
}

/*
|--------------------------------------------------------------------------
| ALERT
|--------------------------------------------------------------------------
*/

.alert {
  flex: 0 0 auto;

  padding: 10px 13px;

  border-radius: 6px;

  margin-bottom: 12px;

  font-size: 13px;
}

.alert-danger {
  background: #fee2e2;

  color: #991b1b;
}

/*
|--------------------------------------------------------------------------
| RSO MODAL
|--------------------------------------------------------------------------
|
| IMPORTANT:
|
| This is intentionally extremely high so it appears
| above the page, tables, sidebar overlays, etc.
|
|--------------------------------------------------------------------------
*/

.modal-overlay {
  position: fixed;

  inset: 0;

  width: 100vw;

  height: 100vh;

  background: rgba(15, 23, 42, 0.65);

  display: flex;

  align-items: center;

  justify-content: center;

  z-index: 2147483647;

  padding: 20px;

  box-sizing: border-box;
}

.modal {
  position: relative;

  z-index: 2147483647;

  background: white;

  width: 720px;

  max-width: 100%;

  max-height: 90vh;

  overflow-y: auto;

  border-radius: 12px;

  box-shadow: 0 25px 70px rgba(0, 0, 0, 0.35);

  animation: modalIn 0.15s ease-out;
}

@keyframes modalIn {
  from {
    opacity: 0;

    transform: translateY(8px) scale(0.98);
  }

  to {
    opacity: 1;

    transform: translateY(0) scale(1);
  }
}

/*
|--------------------------------------------------------------------------
| MODAL HEADER
|--------------------------------------------------------------------------
*/

.modal-header {
  position: sticky;

  top: 0;

  z-index: 10;

  display: flex;

  justify-content: space-between;

  align-items: center;

  padding: 17px 20px;

  background: white;

  border-bottom: 1px solid #e5e7eb;
}

.modal-header h3 {
  margin: 0;

  font-size: 18px;
}

.modal-header small {
  color: #6b7280;

  font-size: 12px;
}

.close-btn {
  width: 34px;

  height: 34px;

  border: none;

  background: #f3f4f6;

  border-radius: 7px;

  font-size: 24px;

  line-height: 24px;

  cursor: pointer;

  color: #6b7280;
}

.close-btn:hover {
  background: #fee2e2;

  color: #dc2626;
}

/*
|--------------------------------------------------------------------------
| MODAL BODY
|--------------------------------------------------------------------------
*/

.modal-body {
  padding: 20px;
}

/*
|--------------------------------------------------------------------------
| DETAIL GRID
|--------------------------------------------------------------------------
*/

.detail-grid {
  display: grid;

  grid-template-columns: repeat(2, 1fr);

  gap: 15px;
}

.detail-grid > div {
  display: flex;

  flex-direction: column;

  gap: 4px;

  padding: 12px;

  background: #f8fafc;

  border: 1px solid #e5e7eb;

  border-radius: 7px;
}

.detail-grid label,
.detail-section label {
  color: #6b7280;

  font-size: 10px;

  font-weight: 700;

  text-transform: uppercase;

  letter-spacing: 0.04em;
}

.detail-section {
  display: flex;

  flex-direction: column;

  gap: 6px;

  margin-top: 18px;
}

.detail-section p {
  margin: 0;

  line-height: 1.5;
}

/*
|--------------------------------------------------------------------------
| RSO EMPLOYEES
|--------------------------------------------------------------------------
*/

.rso-employees {
  background: #f3f4f6;

  padding: 11px;

  border-radius: 6px;

  line-height: 1.5;
}

/*
|--------------------------------------------------------------------------
| RSO JSON
|--------------------------------------------------------------------------
*/

.rso-json {
  margin: 0;

  background: #111827;

  color: #e5e7eb;

  padding: 15px;

  border-radius: 7px;

  overflow-x: auto;

  font-size: 11px;

  line-height: 1.5;
}

/*
|--------------------------------------------------------------------------
| RESPONSIVE
|--------------------------------------------------------------------------
*/

@media (max-width: 1200px) {
  .content-grid {
    grid-template-columns:
      1fr
      1fr;
  }
}

@media (max-width: 900px) {
  .overtime-page {
    overflow: auto;

    height: 100vh;
  }

  .summary-grid {
    grid-template-columns: 1fr;
  }

  .content-grid {
    grid-template-columns: 1fr;

    min-height: 600px;
  }
}

@media (max-width: 768px) {
  .overtime-page {
    padding: 12px;
  }

  .filter-card {
    flex-direction: column;

    align-items: stretch;
  }

  .button-group {
    margin-left: 0;
  }

  .filter-group select {
    width: 100%;
  }

  .content-grid {
    grid-template-columns: 1fr;
  }

  .details-container {
    padding-left: 10px;
  }

  .details-header {
    align-items: flex-start;

    flex-direction: column;
  }

  .employee-total-box {
    align-items: flex-start;
  }

  .detail-grid {
    grid-template-columns: 1fr;
  }

  .modal-overlay {
    padding: 10px;
  }

  .modal {
    max-height: 95vh;
  }
}
</style>
