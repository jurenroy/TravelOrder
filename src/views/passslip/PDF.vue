<template>
  <div class="passslip-card">
    <!-- HEADER -->
    <div class="passslip-header">
      <img :src="headerpic" class="header-image" />

      <h1>PASS SLIP</h1>
    </div>

    <!-- EMPLOYEE INFORMATION -->

    <div class="info-row">
      <div class="info-item">
        <label> 1. Name of Employee </label>

        <div class="value right-align">
          {{ getName(selectedPDF.name_id) }}
        </div>
      </div>

      <div class="info-item division-field">
        <label> 2. Division </label>

        <div class="value right-align">
          {{ getDivision(selectedPDF.division_id) }}
        </div>
      </div>
    </div>

    <!-- PURPOSE -->

    <div class="purpose-section">
      <h3 style="display: flex">3. PURPOSE</h3>

      <div class="purpose-line">
        <input type="checkbox" :checked="isPurpose(1)" />

        <span class="purpose-text"> to coordinate with </span>

        <span class="purpose-blank">
          {{ isPurpose(1) ? selectedPDF.details : "" }}
        </span>
      </div>

      <div class="purpose-line">
        <input type="checkbox" :checked="isPurpose(2)" />

        <span class="purpose-text">
          to attend meeting / appointment / invitation
        </span>

        <span class="purpose-blank">
          {{ isPurpose(2) ? selectedPDF.details : "" }}
        </span>
      </div>

      <div class="purpose-line">
        <input type="checkbox" :checked="isPurpose(3)" />

        <span class="purpose-text">
          to follow up / secure / submit documents
        </span>

        <span class="purpose-blank">
          {{ isPurpose(3) ? selectedPDF.details : "" }}
        </span>
      </div>

      <div class="purpose-line">
        <input type="checkbox" :checked="isPurpose(4)" />

        <span class="purpose-text"> others, please specify </span>

        <span class="purpose-blank">
          {{ isPurpose(4) ? selectedPDF.details : "" }}
        </span>
      </div>
    </div>

    <!-- DATE AND TIME -->

    <div class="schedule-row">
      <div class="info-item">
        <label>4. Scheduled Date</label>

        <div class="value right-align">
          {{ formatDate(selectedPDF.scheduled_date) }}
        </div>
      </div>

      <div class="info-item time-field">
        <label>5. Time</label>

        <div class="time-value">
          Departure:
          <span> {{ formatTime(selectedPDF.departure_time) }}</span>

          &nbsp;&nbsp;&nbsp;&nbsp; Return:
          <span>
            {{ formatTime(selectedPDF.arrival_time) }}
          </span>
        </div>
      </div>
    </div>

    <!-- MAIN SIGNATURE AREA -->

    <div class="main-signature-container">
      <!-- LEFT COLUMN -->

      <div class="left-column">
        <!-- REQUESTING EMPLOYEE -->

        <div class="signature-box">
          <label> 6. Signature of the Requesting Employee </label>

          <div class="signature-space">
            <img
              v-if="selectedPDF.signature"
              :src="apiUrl(`/storage/${selectedPDF.signature}`)"
              style="height: 50px; justify-self: center; display: flex"
            />
          </div>

          <div class="signature-name">
            {{ getName(selectedPDF.name_id) }}
          </div>
        </div>

        <!-- ASSESSMENT -->

        <div class="assessment-box">
          <label>
            8. ASSESSMENT
            <small>(to be filled by Admin-HRMS)</small>
          </label>

          <div class="assessment-option">
            <input
              type="checkbox"
              :checked="isPurposeType('official')"
              style="accent-color: black"
            />

            <span> Official Business </span>
          </div>

          <p class="note">
            *Copy of Notice of Meeting/Invitation/Memorandum/SO or other
            pertinent documents MUST be attached for reference.
          </p>

          <div class="assessment-option">
            <input
              type="checkbox"
              :checked="isPurposeType('personal')"
              style="accent-color: black"
            />

            <span> Personal </span>
          </div>

          <p class="note">
            *Any excess from the allowable hour lunch break shall be deducted to
            leave credits per Rule XVII Sec. 1 Book V of EO 292 and Amended
            Omnibus Rules of the CSC (as amended by CSC MC No. 1, s. 1994).
          </p>
        </div>
      </div>

      <!-- RIGHT COLUMN -->

      <div class="right-column">
        <!-- RECOMMENDED -->

        <div class="signature-box">
          <label> 7. Recommended by the Division</label>

          <div class="signature-space">
            <img
              v-if="selectedPDF.recommended_sig"
              :src="apiUrl(`/storage/${selectedPDF.recommended_sig}`)"
              style="height: 50px; justify-self: center; display: flex"
            />
          </div>

          <div class="signature-name">
            {{ getName(selectedPDF.recommended_by) }}
          </div>
          <div style="justify-self: center">{{ getPositionByNameId(selectedPDF.recommended_by) }}</div>
        </div>

        <!-- APPROVED -->

        <div class="signature-box approval-box">
          <label> 9. APPROVED by </label>

          <div class="signature-space">
            <img
              v-if="selectedPDF.approved_sig"
              :src="apiUrl(`/storage/${selectedPDF.approved_sig}`)"
              style="height: 50px; justify-self: center; display: flex"
            />
          </div>

          <div class="signature-name">
            {{ getName(selectedPDF.approved_by) }}
          </div>

          <div style="justify-self: center">{{ getPositionByNameId(selectedPDF.approved_by) }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import headerpic from "@/assets/requestsf-header.png";
import { API_BASE_URL } from "@/config";
import passslipService from "@/services/passslip";
import { useAuthStore } from "@/store/auth";
export default {
  props: {
    names: {
      type: Array,
      default: () => [],
    },

    selectedPDF: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    const authStore = useAuthStore();
    return {
      headerpic: headerpic,
      signature: authStore.signature,
      slip: {
        coordinate_with: "",
        meeting_details: "",
        document_details: "",
        other_details: "",
      },
      employees: [],
    positions: []
    };
  },
  
  computed: {
    purposeChecks() {
      return {
        coordinate: this.selectedPDF?.details_id == 1,
        meeting: this.selectedPDF?.details_id == 2,
        documents: this.selectedPDF?.details_id == 3,
        others: this.selectedPDF?.details_id == 4,
      };
    },
  },
  methods: {
    apiUrl(path) {
  return `${API_BASE_URL}${path.startsWith('/') ? path : '/' + path}`
},
    async loadEmployees() {
      try {
        const response = await fetch(
          `${API_BASE_URL}/get_employees_json/`
        );

        this.employees = await response.json();

      } catch (error) {
        console.error("Error loading employees:", error);
      }
    },


    async loadPositions() {
      try {
        const response = await fetch(
          `${API_BASE_URL}/get_positions_json/`
        );

        this.positions = await response.json();

      } catch (error) {
        console.error("Error loading positions:", error);
      }
    },


    getPositionByNameId(name_id) {

      // Step 1: Find employee using name_id
      const employee = this.employees.find(
        emp => emp.name_id == name_id
      );


      if (!employee) {
        return "";
      }


      // Step 2: Get employee position_id
      const position_id = employee.position_id;


      // Step 3: Find position using position_id
      const position = this.positions.find(
        pos => pos.position_id == position_id
      );


      if (!position) {
        return "";
      }


      // Step 4: Return position name
      return position.position_name;
    },

    formatTime(dateString) {
      if (!dateString) {
        return "";
      }

      const date = new Date(dateString);

      return date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: "Asia/Manila",
      });
    },
    isPurpose(id) {
      return this.selectedPDF?.details_id == id;
    },
    isPurposeType(type) {
      return this.selectedPDF?.purpose?.toLowerCase() === type.toLowerCase();
    },
    formatDate(dateString) {
      if (!dateString) return "";

      const date = new Date(dateString);

      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    },
    getName(nameId) {
      const person = this.names.find((name) => name.name_id === nameId);

      if (!person) {
        return "";
      }
      return `${person.first_name} ${person.middle_init} ${person.last_name}`;
    },
    getDivision(divisionId) {
      const divisions = {
        1: "MMD",
        2: "FAD",
        3: "GD",
        4: "MSESDD",
        5: "ORD",
      };

      return divisions[divisionId] || "";
    },
    print() {
      window.print();
    },
  },

  mounted() {
    this.loadEmployees();
    this.loadPositions();
  },
};
</script>

<style scoped>
.passslip-card {
  width: 210mm;
  min-height: 297mm;

  background: white;

  padding: 20mm;

  box-sizing: border-box;

  font-family: Arial, Helvetica, sans-serif;

  color: #000;
  display: none;
}
.passslip-card,
.passslip-card * {
  color: #000;
}

/* HEADER */

.passslip-header {
  text-align: center;

  margin-bottom: 25px;
}

.header-image {
  width: 100%;

  margin-bottom: 15px;
}

.passslip-header h1 {
  font-size: 22px;

  margin: 0;

  letter-spacing: 2px;
}

.copy-label {
  font-size: 14px;

  margin-top: 5px;
}

/* GENERAL ROWS */

.info-row {
  display: flex;

  border: 1px solid #000;
  border-bottom: none;
}

.info-item {
  flex: 1;

  padding: 12px;
}

/* vertical separator before Division */

.division-field {
  border-left: 1px solid #000;
}

.info-item label {
  display: block;

  font-weight: bold;

  margin-bottom: 15px;
}

.value {
  min-height: 25px;
}

.right-align {
  text-align: right;
}

/* PURPOSE */

.purpose-section {
  border: solid black 1px;
  padding: 20px;
  border-bottom: none;
}

.purpose-section h3 {
  text-align: center;
  font-size: 15px;
}

.purpose-line {
  display: flex;

  align-items: center;

  width: 100%;

  margin-bottom: 10px;

  font-size: 13px;
}

.purpose-line input[type="checkbox"] {
  width: 13px;

  height: 13px;

  margin-right: 6px;

  accent-color: black;
}

.purpose-text {
  white-space: nowrap;

  margin-right: 5px;
}

.purpose-blank {
  flex: 1;

  border-bottom: 1px solid #000;

  min-height: 18px;

  padding-left: 10px;
}

.checkbox-line {
  font-size: 13px;

  margin-bottom: 15px;
}

.blank {
  display: inline-block;

  min-width: 200px;

  border-bottom: 1px solid black;

  margin-left: 10px;
}

/* TIME */

.schedule-row {
  display: flex;

  border: 1px solid #000;
}

.schedule-row .info-item {
  flex: 1;

  padding: 12px;
}

.time-field {
  border-left: 1px solid #000;
}

.info-item label {
  display: block;

  font-weight: bold;

  margin-bottom: 10px;
}

.value,
.time-value {
  min-height: 25px;

  padding: 5px 0;
}

.right-align {
  text-align: right;
}

.time-value span {
  margin-left: 5px;
}

/* MAIN FLEX AREA */

.main-signature-container {
  display: flex;
  border: 1px solid #000;
  border-top: none;
}

/* LEFT COLUMN */

.left-column {
  flex: 1;
  border-right: 1px solid #000;

  display: flex;
  flex-direction: column;
}

.left-column .signature-box {
  flex: 0.3; /* 30% */
  padding: 12px;

  border-bottom: 1px solid #000;
}

.left-column .assessment-box {
  flex: 0.7; /* 70% */
  padding: 12px;
}

/* RIGHT COLUMN */

.right-column {
  flex: 1;

  display: flex;
  flex-direction: column;
}

.right-column .signature-box:first-child {
  flex: 1; /* 50% */

  padding: 12px;

  border-bottom: 1px solid #000;
}

.right-column .approval-box {
  flex: 1; /* 50% */

  padding: 12px;
}

/* SIGNATURE SPACE */

.signature-space {
  height: 60px;

  display: flex;
  justify-content: center;
  align-items: flex-end;
}

.signature-name {
  margin-top: -10px;
  text-align: center;
  border-top: 1px solid #000;

  padding-top: 5px;
}

/* ASSESSMENT */

.assessment-box {
  padding: 12px;
}

.assessment-box small {
  font-weight: normal;

  font-size: 11px;
}

.note {
  font-size: 10px;

  line-height: 1.3;

  margin: 8px 0 15px 15px;
}

/* APPROVAL */

.approval-box {
  margin-top: 0px;
}

/* PRINT */

@media print {
  .passslip-card {
    width: 100%;

    min-height: auto;

    padding: 15mm;
    display: block;
  }

  body {
    margin: 0;
  }
}
</style>
