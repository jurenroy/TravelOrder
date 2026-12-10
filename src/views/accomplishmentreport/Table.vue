<template>
    <div class="luxury-title">    
        <div class="radio-inputs">
          <label class="radio" v-for="option in options" :key="option">
            <input type="radio" name="status" v-model="selectedStatus" :value="option">
            <span class="name">
              {{ option }}
              <span class="pending-count" v-if="option == 'Pending'">{{ pendingCount < 9 ? pendingCount : '9+'}}</span>
            </span>
          </label>
        </div>
        <div>
        </div>
      </div>
  <div class="luxury-search-bar">
    <div class="luxury-search-box notprintable">
      <img
        class="luxury-search-icon"
        @click="loadReports(true)"
        src="../../assets/search.png"
        alt="Search"
        style="cursor: pointer"
      />
      <input
        class="luxury-search-input"
        type="text"
        v-model="searchQuery"
        @keyup.enter="loadReports(true)"
        placeholder="Search Name"
      />
    </div>

    <button
      v-if="mawala && [2, 15, 24, 76, 39].includes(nameId)"
      class="luxury-btn"
      @click="downloadCSV"
    >
      <div class="luxury-btn-icon">
        <img
          class="luxury-download-icon"
          src="../../assets/download_excel.png"
          alt="Download"
        />
      </div>
      <div class="luxury-btn-text">Download Summary Reports</div>
    </button>
  </div>

  <div v-if="loading" class="loader"></div>
  <div class="outer notprintable">
    <div
      class="scrollable-table"
      @scroll.passive="handleScroll"
      ref="scrollContainer"
    >
      <table>
        <thead>
          <tr>
            <th>Prepared By</th>
            <th>Period</th>
            <th>Date</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(report, index) in reports" :key="report.id">
            <td>
              {{
                (report.name || report.employee_name).toUpperCase()
              }}
            </td>
            <td>
              {{ formatDate(report.period_start) }}-
              {{ formatDate(report.period_end) }}
            </td>
            <td>
              {{ formatDate(report.datetime_created) }}
            </td>

            <td>
                <p class="status-pending-approval" v-if="!report.approve_signature">For Approval</p>
                <p class="status-approved-approval" v-if="report.approve_signature">Approved </p>
            </td>

            <td class="status-actions">
              <button
                v-if="selectedReportId !== report.id"
                type="button"
                @click="viewPdf(report)"
              >
                View PDF
              </button>
              <button
                v-if="selectedReportId == report.id"
                type="button"
                @click="closePdf()"
              >
                Close PDF
              </button>
              <button
                v-if="canModifyReport(report)"
                type="button"
                class="edit-button"
                @click="editReport(report)"
              >
                Edit
              </button>
              <button
                v-if="canModifyReport(report)"
                type="button"
                class="delete-button"
                @click="askDelete(report)"
              >
                Delete
              </button>
              <button
                v-if="report.approvebutton && !report.approve_signature"
                type="button"
                @click="approveReport(report)"
              >
                Approve
              </button>
            </td>
          </tr>
        </tbody>
      </table>
      <h1 style="text-align: center; margin-bottom: 0px;" v-if="!reports.length">NO MATCH FOUND</h1>
    </div>
  </div>
<div
  v-if="deleteReportData"
  class="delete-confirm-overlay"
>
  <div class="delete-confirm-modal">

    <div class="delete-confirm-icon">
      !
    </div>

    <h2>
      Delete Report?
    </h2>

    <p>
      Are you sure you want to delete this
      accomplishment report?
    </p>

    <div class="delete-confirm-report">
      <strong>
        {{ deleteReportData.employee_name }}
      </strong>

      <span>
        {{ formatDate(deleteReportData.period_start) }}
        -
        {{ formatDate(deleteReportData.period_end) }}
      </span>
    </div>

    <div class="delete-confirm-warning">
      This action cannot be undone.
    </div>

    <div class="delete-confirm-actions">

      <button
        type="button"
        class="delete-no-button"
        @click="cancelDelete"
        :disabled="deleting"
      >
        No
      </button>

      <button
        type="button"
        class="delete-yes-button"
        @click="confirmDelete"
        :disabled="deleting"
      >
        {{ deleting ? "Deleting..." : "Yes, Delete" }}
      </button>

    </div>

  </div>
</div>
  <AccomplishmentReportPdf
    v-if="showPdf"
    :report-id="selectedReportId"
    @close="closePdf"
  />
</template>

<script>
import axios from "axios";

import AccomplishmentReportPdf from "./pdf.vue";
import { API_BASE_URL } from "@/config.js";
import { useAuthStore } from '../../store/auth';
import { usePendingStore } from '@/store/pending';

export default {
  name: "Table",

  components: {
    AccomplishmentReportPdf,
  },

  data() {
    const authStore = useAuthStore();
    return {
      pendingStore: usePendingStore(),
      selectedStatus: 'Pending',
      options: ['Pending', 'Done', 'Me'],
      reports: [],
      searchQuery: '',
      loading: false,
      nameId: authStore.name_id,
        signature: authStore.signature,


      error: null,

      /*
       * ID passed to PDF component.
       */

      selectedReportId: null,

      showPdf: false,

      deleteReportData: null,
      deleting: false,
    };
  },
watch: {
  selectedStatus() {
  this.loadReports(true); // Pass true to reset on status change
},
},
computed:{
    pendingCount() {
    return this.pendingStore.report
  },
},
  mounted() {
    this.loadReports(true);
    window.addEventListener("afterprint", this.closePdf);
  },
  beforeDestroy() {
    clearInterval(this.fetchInterval); // Clear the interval when the component is destroyed
    window.removeEventListener("afterprint", this.closePdf);
  },

  methods: {
//     async handleScroll() {
//   const container = this.$refs.scrollContainer;

//   const threshold = 100;

//   const isNearBottom =
//     container.scrollTop + container.clientHeight >=
//     container.scrollHeight - threshold;

//   if (isNearBottom && !this.isLoadingReports) {
//     const previousScrollTop = container.scrollTop;
//     const previousScrollHeight = container.scrollHeight;

//     this.isLoadingReports = true;

//     try {
//       await this.loadReports(false);

//       // Wait for Vue to update the DOM
//       await this.$nextTick();

//       const newScrollHeight = container.scrollHeight;

//       // Preserve the user's position relative to the existing content
//       container.scrollTop =
//         previousScrollTop + (newScrollHeight - previousScrollHeight);
//     } finally {
//       this.isLoadingReports = false;
//     }
//   }
// },
 handleScroll() {
      const container = this.$refs.scrollContainer;
      if (
        container.scrollTop + container.clientHeight >=
        container.scrollHeight - 100
      ) {
        console.log("scroll");
        // Near bottom, load more
        this.loadReports();
      }
    },
editReport(report) {
  this.$emit(
    "edit-report",
    report.id
  );
},
canModifyReport(report) {

  if (report.approve_signature) {
    return false;
  }

  return (
    Number(report.name_id) ===
    Number(this.nameId)
  );
},
askDelete(report) {
  this.deleteReportData = report;
},
cancelDelete() {
  this.deleteReportData = null;
},
async confirmDelete() {
  if (!this.deleteReportData) {
    return;
  }

  const reportId =
    this.deleteReportData.id;

  this.deleting = true;

  try {

    await axios.delete(
      `${API_BASE_URL}/accomplishment-reports/${reportId}`
    );

    /*
     * Close confirmation.
     */

    this.deleteReportData = null;

    /*
     * Reload table.
     */

    await this.loadReports(true);

  } catch (error) {

    console.error(
      "Failed to delete accomplishment report:",
      error.response?.data || error
    );

    alert(
      error.response?.data?.message ||
      "Failed to delete accomplishment report."
    );

  } finally {

    this.deleting = false;

  }
},
    async loadReports(reset = false) {
        if (reset) {
        this.reports = []; // Clear the array only when status changes
      }
      const params = {};
      console.log(reset)
      console.log(this.reports.length)
      this.loading = true;

      this.error = null;
      if (this.searchQuery) params.search = this.searchQuery;

      try {
        const response = await axios.get(
          `${API_BASE_URL}/accomplishment-reports/${this.nameId}/${this.selectedStatus}/10/${this.reports.length}`,
          { params }
        );

        const data = Array.isArray(response.data)
          ? response.data
          : Array.isArray(response.data?.data)
            ? response.data.data
            : [];
        
            // When loading more, prevent duplicates
        const existingIds = new Set(
          this.reports.map((report) => report.id)
        );
        
        const uniqueNewData = data.filter(
          (report) => !existingIds.has(report.id)
        );
        
        this.reports = [...this.reports, ...uniqueNewData];


      } catch (error) {
        console.error("Failed to load reports:", error.response?.data || error);

        this.error =
          error.response?.data?.message ||
          "Failed to load accomplishment reports.";
      } finally {
        this.loading = false;
      }
    },

    viewPdf(report) {
      this.selectedReportId = report.id;
      this.showPdf = true;
      setTimeout(() => {
        window.print();
      }, 1000); // 500 milliseconds = 0.5 seconds.
    },
    closePdf() {
      this.showPdf = false;
      this.selectedReportId = null;
    },
    async approveReport(report) {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/accomplishment-reports/approve/${report.id}`,
      {
        approve_signature: this.signature
      }
    );

    // Update the report immediately
    this.loadReports(true)

  } catch (error) {
    console.error('Error approving report:', error);

    alert(
      error.response?.data?.message ||
      'Failed to approve accomplishment report.'
    );
  }
},

    formatDate(date) {
      if (!date) {
        return "";
      }

      const parsedDate = new Date(date);

      if (isNaN(parsedDate.getTime())) {
        return "";
      }

      return parsedDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    },
  },
};
</script>

<style>
.delete-confirm-overlay {
  position: fixed;

  inset: 0;

  z-index: 9999;

  display: flex;

  align-items: center;
  justify-content: center;

  padding: 20px;

  background: rgba(17, 24, 39, 0.55);

  backdrop-filter: blur(3px);
}

/*
|--------------------------------------------------------------------------
| MODAL
|--------------------------------------------------------------------------
*/

.delete-confirm-modal {
  width: 100%;
  max-width: 420px;

  padding: 28px;

  border-radius: 14px;

  background: linear-gradient(
    135deg,
    #8a6a2f 0%,
    #b08a3e 50%,
    #9a7635 100%
  );

  box-shadow:
    0 20px 50px rgba(0, 0, 0, 0.25),
    0 4px 15px rgba(184, 134, 11, 0.25);

  text-align: center;
}

/*
|--------------------------------------------------------------------------
| ICON
|--------------------------------------------------------------------------
*/

.delete-confirm-icon {
  display: flex;

  align-items: center;
  justify-content: center;

  width: 48px;
  height: 48px;

  margin: 0 auto 15px;

  border-radius: 50%;

  background: #fefcf2;

  color: #dc2626;

  font-size: 24px;
  font-weight: 800;
}

/*
|--------------------------------------------------------------------------
| TITLE
|--------------------------------------------------------------------------
*/

.delete-confirm-modal h2 {
  margin: 0;

  color: #111827;

  font-size: 20px;
  font-weight: 700;
}

/*
|--------------------------------------------------------------------------
| DESCRIPTION
|--------------------------------------------------------------------------
*/

.delete-confirm-modal p {
  margin: 8px 0 16px;

  color: #6b7280;

  font-size: 13px;

  line-height: 1.5;
}

/*
|--------------------------------------------------------------------------
| REPORT INFO
|--------------------------------------------------------------------------
*/

.delete-confirm-report {
  display: flex;

  flex-direction: column;

  gap: 4px;

  margin-bottom: 14px;

  padding: 12px;

  border-radius: 7px;

  background: #f9fafb;

  color: #374151;

  font-size: 12px;
}

.delete-confirm-report span {
  color: #6b7280;
}

/*
|--------------------------------------------------------------------------
| WARNING
|--------------------------------------------------------------------------
*/

.delete-confirm-warning {
  margin-bottom: 20px;

  color: #dc2626;

  font-size: 11px;
  font-weight: 600;
}

/*
|--------------------------------------------------------------------------
| BUTTONS
|--------------------------------------------------------------------------
*/

.delete-confirm-actions {
  display: flex;

  justify-content: flex-end;

  gap: 8px;
}

.delete-confirm-actions button {
  height: 38px;

  padding: 0 16px;

  border-radius: 6px;

  font-size: 13px;
  font-weight: 600;

  cursor: pointer;
}

/*
|--------------------------------------------------------------------------
| NO
|--------------------------------------------------------------------------
*/

.delete-no-button {
  border: 1px solid #d1d5db;

  background: #fff;

  color: #374151;
}

.delete-no-button:hover {
  background: #f3f4f6;
}

/*
|--------------------------------------------------------------------------
| YES DELETE
|--------------------------------------------------------------------------
*/

.delete-yes-button {
  border: 1px solid #dc2626;

  background: #dc2626;

  color: #fff;
}

.delete-yes-button:hover {
  background: #b91c1c;
}

.delete-confirm-actions button:disabled {
  opacity: 0.5;

  cursor: not-allowed;
}
</style>
