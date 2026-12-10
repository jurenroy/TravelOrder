<template>
  <div class="accomplishment-report">
    <!-- Loading -->
    <div v-if="loadingReport" class="accomplishment-report-loading">
      Loading accomplishment report...
    </div>

    <!-- Error -->
    <div v-else-if="!report" class="accomplishment-report-error">
      Unable to load accomplishment report.
    </div>

    <!-- A4 DOCUMENT -->
    <div v-else class="accomplishment-report-page">
      <!-- DATE -->
      <div class="accomplishment-report-date">
        {{ formatDateT(report.datetime_created) }}
      </div>

      <!-- TITLE -->
      <div class="accomplishment-report-title">ACCOMPLISHMENT REPORT</div>

      <!-- ACCOMPLISHMENTS -->
      <div class="accomplishment-report-accomplishments" style="margin-top: 35px; font-size: 15px;">
        <div
          v-for="(item, index) in orderedItems"
          :key="item.id"
          class="accomplishment-report-accomplishment-item"
        >
          {{ getLetter(index) }}.
          {{ item.text }}
        </div>
      </div>

      <!-- PREPARED BY -->
      <div class="accomplishment-report-prepared">
        <div class="accomplishment-report-prepared-label">Prepared by:</div>

        <div class="accomplishment-report-prepared-signature">
          <!-- Signature -->
          <img
            v-if="report.signature"
            :src="getSignatureUrl(report.signature)"
            class="accomplishment-report-signature-image"
            alt="Prepared by signature"
          />

          <div
            class="accomplishment-report-prepared-name"
            :style="{ marginTop: !report.signature ? '60px' : '0' }"
          >
            {{(report.employee_name).toUpperCase()}}
          </div>

          <div class="accomplishment-report-prepared-position">Contractual</div>
        </div>
      </div>

      <!-- ACCEPTANCE OF WORK ACCOMPLISHMENT -->
      <div class="accomplishment-report-section">
        <div class="accomplishment-report-section-title">
          ACCEPTANCE OF WORK ACCOMPLISHMENT
        </div>

        <div class="accomplishment-report-section-content">
          This is to certify that {{(report.employee_name).toUpperCase()}}, Job Order/Contract of
          Service employee, has satisfactorily and acceptably completed the
          above-mentioned work covering the period
          <span class="date-range">
    {{ formatDate(report.period_start) }} - {{ formatDate(report.period_end) }}
  </span>
  , and fulfilled the terms and
          conditions stipulated in the Job Order/Contract hereto attached.
        </div>

        <div class="accomplishment-report-section-content">
          This Certification is issued in compliance with the existing
          accounting regulations.
        </div>
      </div>

      <!-- INSPECTION REPORT -->
      <div class="accomplishment-report-section">
        <div class="accomplishment-report-section-title">INSPECTION REPORT</div>

        <div class="accomplishment-report-section-content">
          This is to certify that I have personally inspected the work
          accomplishment of the above name employee in accordance with the terms
          stipulated in the Job Order/Contract hereto attached.
        </div>
      </div>

      <!-- NOTED BY -->
      <div class="accomplishment-report-noted">
        <div class="accomplishment-report-noted-label">Noted by:</div>

        <div class="accomplishment-report-noted-signature">
          <!-- Approval Signature -->
          <img
            v-if="report.approve_signature"
            :src="getSignatureUrl(report.approve_signature)"
            class="accomplishment-report-signature-image"
            alt="Approval signature"
          />

          <div
            class="accomplishment-report-noted-name"
            :style="{ marginTop: !report.approve_signature ? '60px' : '0' }"
            style="margin-bottom: 0;"
          >
            {{ report.chief_name }}
          </div>

          <div class="accomplishment-report-noted-position">
            {{ report.chief_position }}
          </div>
        </div>
      </div>
    </div>

    <!-- PRINT BUTTON -->
    <div v-if="report" class="accomplishment-report-print-wrapper">
      <button
        type="button"
        class="accomplishment-report-print-button"
        @click="printReport"
      >
        Print Report
      </button>
    </div>
  </div>
</template>

<script>
import { API_BASE_URL } from "@/config";
import axios from "axios";

export default {
  name: "AccomplishmentReportView",

  props: {
    /*
     * You can pass:
     *
     * <AccomplishmentReportView :report-id="4" />
     *
     * If you don't pass it, it will try to get
     * the ID from Vue Router.
     */
    reportId: {
      type: [Number, String],
      default: null,
    },
  },

  data() {
    return {
      report: null,

      loadingReport: false,
    };
  },

  computed: {
    /*
     * Always display items according to display_order.
     */
    orderedItems() {
      if (!this.report || !this.report.items) {
        return [];
      }

      return [...this.report.items].sort((a, b) => {
        return Number(a.display_order) - Number(b.display_order);
      });
    },

    /*
     * Get the actual report ID.
     */
    currentReportId() {
      if (this.reportId) {
        return this.reportId;
      }

      if (this.$route && this.$route.params && this.$route.params.id) {
        return this.$route.params.id;
      }

      return 4;
    },
  },

  mounted() {
    this.loadReport();
  },
  watch: {
    currentReportId: async function () {
      await this.loadReport();
    },
  },
  methods: {
    /*
     * Load submitted accomplishment report.
     */
    async loadReport() {
      this.loadingReport = true;
      console.log(this.currentReportId);

      try {
        const response = await axios.get(
          `${API_BASE_URL}/accomplishment-reports/${this.currentReportId}`
        );

        this.report = response.data;
        console.log(this.getSignatureUrl(this.report.signature));
      } catch (error) {
        console.error(
          "Failed to load accomplishment report:",
          error.response?.data || error
        );

        this.report = null;
      } finally {
        this.loadingReport = false;
      }
    },

    /*
     * Convert:
     *
     * 2026-08-13T09:41:22.000000Z
     *
     * into:
     *
     * August 13, 2026
     */
    formatDate(date) {
      if (!date) {
        return "";
      }

      const parsedDate = new Date(date);

      if (isNaN(parsedDate.getTime())) {
        return "";
      }

      return parsedDate.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      });
    },
    formatDateT(date) {
  if (!date) {
    return "";
  }

  const parsedDate = new Date(date);

  if (isNaN(parsedDate.getTime())) {
    return "";
  }

  return `${parsedDate.getFullYear()}, ${parsedDate.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
  })}`;
},

    /*
     * Convert:
     *
     * 0 -> a
     * 1 -> b
     * 2 -> c
     */
    getLetter(index) {
      return String.fromCharCode(97 + index);
    },

    /*
     * Build signature URL.
     *
     * API:
     *
     * images/example.jpg
     *
     * becomes:
     *
     * /storage/images/example.jpg
     */
    getSignatureUrl(path) {
      if (!path) {
        return "";
      }
      return `${API_BASE_URL}/storage/${path}`;
    },

    /*
     * Browser print.
     */
    printReport() {
      window.print();
    },
  },
};
</script>

<style scoped>
/* =========================================================
     MAIN
     ========================================================= */

.accomplishment-report {
  width: 100%;

  background: #f3f4f6;

  padding: 20px 0;
  display: none;
}

/* =========================================================
     A4 PAGE
     ========================================================= */

.accomplishment-report-page {
  box-sizing: border-box;

  width: 210mm;
  min-height: 297mm;

  margin: 0 auto;

  padding: 20mm 20mm 20mm 25mm;

  background: #ffffff;

  color: #000000;

  font-family: "Times New Roman", Times, serif;

  font-size: 13pt;

  line-height: 0.4;

  box-shadow: 0 2px 15px rgba(0, 0, 0, 0.12);
}

/* =========================================================
     DATE
     ========================================================= */

.accomplishment-report-date {
  margin-bottom: 20px;

  text-align: right;
}

/* =========================================================
     TITLE
     ========================================================= */

.accomplishment-report-title {
  margin-bottom: 22px;

  text-align: center;

  font-size: 15pt;

  font-weight: bold;
}

/* =========================================================
     ACCOMPLISHMENTS
     ========================================================= */

.accomplishment-report-accomplishments {
  width: 100%;

  margin-left: auto;
  margin-right: auto;

  margin-bottom: 35px;

  text-align: left;
  margin-top: 20px;
}

.accomplishment-report-accomplishment-item {
  margin-bottom: 4px;

  line-height: 1.4;
}

/* =========================================================
     PREPARED BY
     RIGHT SIDE
     ========================================================= */

.accomplishment-report-prepared {
  margin-top: 5px;

  margin-bottom: 15px;

  text-align: right;
}
.date-range {
  display: inline-block;
  white-space: nowrap;
}

.accomplishment-report-prepared-label {
  text-align: right;
  margin-right: 20%;
}

.accomplishment-report-prepared-signature {
  width: 250px;

  margin-left: auto;

  text-align: center;
}

.accomplishment-report-prepared-name {
  font-weight: bold;
}

.accomplishment-report-prepared-position {
  margin-top: 15px;
}

/* =========================================================
     SIGNATURE
     ========================================================= */

.accomplishment-report-signature-image {
  display: block;

  width: 150px;
  height: 60px;

  margin: 0 auto 5px;

  object-fit: contain;
}

/* =========================================================
     ACCEPTANCE / INSPECTION
     ========================================================= */

.accomplishment-report-section {
  width: 100%;
  text-align: center;
}

.accomplishment-report-section-title {
  margin-bottom: 20px;

  text-align: center;

  font-weight: bold;
  margin-top: 30px;
}

.accomplishment-report-section-content {
  margin-bottom: 10px;

  text-align: justify;

  line-height: 1.2;
}

/* =========================================================
     NOTED BY
     RIGHT SIDE
     ========================================================= */

.accomplishment-report-noted {
  margin-top: 35px;

  text-align: right;
}

.accomplishment-report-noted-label {
  text-align: right;
  margin-right: 20%;
}

.accomplishment-report-noted-signature {
  width: 250px;

  margin-left: auto;

  text-align: center;
}

.accomplishment-report-noted-name {
  font-weight: bold;
}

.accomplishment-report-noted-position {
  margin-top: 15px;
}

/* =========================================================
     LOADING / ERROR
     ========================================================= */

.accomplishment-report-loading,
.accomplishment-report-error {
  width: 210mm;

  margin: 40px auto;

  padding: 30px;

  box-sizing: border-box;

  background: #ffffff;

  text-align: center;

  font-family: Arial, sans-serif;

  color: #6b7280;
}

.accomplishment-report-error {
  color: #dc2626;
}

/* =========================================================
     PRINT BUTTON
     ========================================================= */

.accomplishment-report-print-wrapper {
  width: 210mm;

  margin: 15px auto 0;

  text-align: right;
}

.accomplishment-report-print-button {
  height: 38px;

  padding: 0 16px;

  border: 0;

  border-radius: 6px;

  background: #2563eb;

  color: #ffffff;

  font-family: Arial, sans-serif;

  font-size: 13px;

  font-weight: 600;

  cursor: pointer;
}

.accomplishment-report-print-button:hover {
  background: #1d4ed8;
}

/* =========================================================
     PRINT
     ========================================================= */

@page {
  size: A4 portrait;

  margin: 0;
}

@media print {
  .accomplishment-report {
    padding: 0;

    background: #ffffff;
    display: flex;
  }

  .accomplishment-report-page {
    width: 210mm;
    min-height: 290mm;

    margin: 0;

    padding: 15mm 15mm 15mm 15mm;

    box-shadow: none;
  }

  .accomplishment-report-print-wrapper {
    display: none;
  }

  .accomplishment-report-loading,
  .accomplishment-report-error {
    display: none;
  }
}

/* =========================================================
     MOBILE
     ========================================================= */

@media screen and (max-width: 800px) {
  .accomplishment-report {
    padding: 10px 0;
  }

  .accomplishment-report-page {
    width: 100%;

    min-height: auto;

    padding: 10px 15px;

    box-shadow: none;
  }

  .accomplishment-report-accomplishments {
    width: 100%;
  }

  .accomplishment-report-print-wrapper {
    width: 100%;

    padding: 0 15px;

    box-sizing: border-box;
  }
}
</style>
