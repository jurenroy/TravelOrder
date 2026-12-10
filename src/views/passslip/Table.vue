<template>
  <div class="luxury-search-container notprintable">
    <div v-if="load" class="loader"></div>
    <div class="luxury-title">
      <div class="radio-inputs">
        <label class="radio" v-for="option in options" :key="option">
          <input
            type="radio"
            name="status"
            v-model="selectedStatus"
            :value="option"
          />
          <span class="name">
            {{ option }}
            <span class="pending-count" v-if="option == 'Pending'">{{
              pendingCount < 9 ? pendingCount : "9+"
            }}</span>
          </span>
        </label>
      </div>
      <div>
        <!-- <select v-model="numberOfRows" id="rows">
        <option v-for="rows in rowOptions" :key="rows" :value="rows">
          {{ rows }}
        </option>
      </select> -->
      </div>
    </div>
    <div class="luxury-search-bar">
      <div class="luxury-search-box">
        <img
          class="luxury-search-icon"
          @click="fetchData(true)"
          src="../../assets/search.png"
          alt="Search"
          style="cursor: pointer"
        />
        <input
          class="luxury-search-input"
          type="text"
          v-model="searchQuery"
          @keyup.enter="fetchData(true)"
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
  </div>
  <div class="outer notprintable">
    <div
      class="scrollable-table"
      @scroll.passive="handleScroll"
      ref="scrollContainer"
    >
      <table border="1" cellpadding="8">
        <thead>
          <tr>
            <th>Name</th>
            <th>Purpose</th>
            <th>Scheduled Date</th>
            <th>Out/Returned Time</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="passslip in passslips" :key="passslip.id">
            <td>{{ getName(passslip.name_id) }}</td>
            <td>
              {{ getDetails(passslip.details_id) }}: {{ passslip.details }}
            </td>
            <td>{{ formatDate(passslip.scheduled_date) }}</td>
            <td>
              {{ formatTime(passslip.departure_time) }}
              <span v-if="passslip.departure_time && passslip.arrival_time">
                - {{ formatTime(passslip.arrival_time) }} {{ passslip.purpose === 'personal' ? `(${passslip.difference})`  : '(official)' }}
              </span>
            </td>
            <td>{{ passslip.status }}</td>
            <td style="display: flex; justify-content: center;">
              <button class="status-actions" @click="showQRCode(passslip)">VIEW QR CODE</button>
              <button class="status-actions" @click="viewPassSlip(passslip)">
                {{
                  selectedPDF && selectedPDF.id === passslip.id
                    ? "CLOSE PASS SLIP"
                    : "VIEW PASS SLIP"
                }}
              </button>
              <button class="status-actions"
                v-if="passslip.status == 'pending' && nameId !== passslip.name_id && selectedStatus !== 'Overdue' && (passslip.canRecommend || nameId == 15)"
                @click="confirmRecommend(passslip.id)"
              >
                RECOMMEND
              </button>
              <button class="status-actions"
                v-if="passslip.status == 'recommended' && nameId !== passslip.name_id && selectedStatus !== 'Overdue' && passslip.canApprove"
                @click="confirmApprove(passslip.id)"
              >
                APPROVE
              </button>
              <!-- <button class="status-actions"
                v-if="!['out', 'returned'].includes(passslip.status) && nameId == passslip.name_id && selectedStatus !== 'Overdue'"
                @click="confirmApprove(passslip.id)"
              >
                CANCEL
              </button> -->
            </td>
          </tr>
        </tbody>
      </table>
      <h2
        v-if="passslips.length == 0"
        class="no-match"
        style="text-align: center"
      >
        NO MATCH FOUND
      </h2>
    </div>
  </div>
  <div v-if="showQRModal" class="qr-overlay" @click.self="closeQR">
    <div class="qr-card">
      <button
        @click="closeQR"
        style="
          display: flex;
          justify-self: end;
          margin-bottom: -30px;
          margin-top: -10px;
        "
      >
        ✕
      </button>

      <h2>MGBX PASS SLIP</h2>

      <h3>{{ getName(selectedPassSlip.name_id) }}</h3>

      <img v-if="qrCodeUrl" :src="qrCodeUrl" class="qr-image" />
      <p style="margin-top: -30px; font-size: 10px">
        <b>*note QR Code is not reusable</b>
      </p>

      <p><b>Scheduled Date:</b> {{ selectedPassSlip.scheduled_date }}</p>
      <p>
        <b>Purpose:</b> {{ getDetails(selectedPassSlip.details_id) }} :
        {{ selectedPassSlip.details }}
      </p>
      <p><b>Status:</b> {{ selectedPassSlip.status }}</p>
      <h2>{{ getStatusTitle(selectedPassSlip.status) }}</h2>

      <p>{{ getStatusMessage(selectedPassSlip.status) }}</p>
    </div>
  </div>
  <div v-if="popup.show" class="passslip-form-popup-overlay">
    <div class="passslip-form-popup" :class="popup.type">
      <div class="passslip-form-popup-icon">
        <span v-if="popup.type === 'success'">✓</span>
        <span v-else>!</span>
      </div>

      <h3>{{ popup.title }}</h3>

      <p>{{ popup.message }}</p>

      <button class="passslip-form-popup-button" @click="popup.show = false">
        Continue
      </button>
    </div>
  </div>
  <div v-if="confirmPopup.show" class="passslip-confirm-overlay">
    <div class="passslip-confirm-box">
      <div class="confirm-icon">?</div>

      <h3>
        {{ confirmPopup.title }}
      </h3>

      <p>
        {{ confirmPopup.message }}
      </p>

      <div class="confirm-buttons">
        <button class="confirm-yes" @click="executeConfirm">Confirm</button>

        <button class="confirm-no" @click="cancelConfirm">Cancel</button>
      </div>
    </div>
  </div>
  <pdf v-if="selectedPDF" :names="names.flat()" :selectedPDF="selectedPDF" />
</template>
<script>
import axios from "axios";
import { API_BASE_URL } from "../../config";
import QRCode from "qrcode";
import mgbx from "../../assets/mgbx.png";
import pdf from "./PDF.vue";
import { useAuthStore } from "@/store/auth";

export default {
  name: "PassSlipTable",
  components: {
    pdf,
  },
  data() {
    const authStore = useAuthStore();
    return {
      passslips: [],
      names: [],
      qrCodeUrl: "",
      showQRModal: false,
      selectedPassSlip: {},
      selectedPDF: null,
      load: true,
      selectedStatus: "Active",
      numberOfRows: 10, // Default number of rows to fetch
      searchQuery: "",
      options: ["Active", "Done", "Overdue", "Me"],
      nameId: authStore.name_id,
      signature: authStore.signature,
      popup: {
        show: false,
        type: "success",
        title: "",
        message: "",
      },
      confirmPopup: {
        show: false,
        type: "",
        action: "",
        id: null,
      },
    };
  },
  mounted() {
    this.getPassSlips();
    this.loadNames();
    window.addEventListener("afterprint", this.handleAfterPrint);
  },
  beforeDestroy() {
    window.removeEventListener("afterprint", this.handleAfterPrint);
  },
  methods: {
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
    handleAfterPrint() {
      // Code to execute after printing
      this.selectedPDF = null;
      // You can reset any flags or perform cleanup here
    },
    viewPassSlip(item) {
      if (this.selectedPDF && this.selectedPDF.id === item.id) {
        this.selectedPDF = null; // Close
      } else {
        this.selectedPDF = item; // Open
        setTimeout(() => {
          window.print();
        }, 1000); // 500 milliseconds = 0.5 seconds
      }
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
    confirmRecommend(id) {
      this.confirmPopup = {
        show: true,
        action: "recommend",
        id: id,
        title: "Confirm Recommendation",
        message: "Are you sure you want to recommend this pass slip?",
      };
    },

    confirmApprove(id) {
      this.confirmPopup = {
        show: true,
        action: "approve",
        id: id,
        title: "Confirm Approval",
        message: "Are you sure you want to approve this pass slip?",
      };
    },

    async executeConfirm() {
      this.confirmPopup.show = false;

      if (this.confirmPopup.action === "recommend") {
        await this.recommendPassSlip(this.confirmPopup.id);
      }

      if (this.confirmPopup.action === "approve") {
        await this.approvePassSlip(this.confirmPopup.id);
      }
    },

    cancelConfirm() {
      this.confirmPopup.show = false;
    },
    async recommendPassSlip(selectedRecommend) {
      try {
        const formData = new FormData();

        formData.append("recommended_by", this.nameId);

        formData.append("recommended_sig", this.signature);

        await axios.post(
          `${API_BASE_URL}/passslip/${selectedRecommend}/recommend`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );

        await this.getPassSlips(true);

        this.popup = {
          show: true,
          type: "success",
          title: "Pass Slip Recommended",
          message: "The pass slip has been successfully recommended.",
        };
      } catch (error) {
        console.error(error);

        this.popup = {
          show: true,
          type: "error",
          title: "Recommendation Failed",
          message: "Unable to recommend the pass slip. Please try again.",
        };
      }
    },

    async approvePassSlip(selectedApprove) {
      try {
        const formData = new FormData();

        formData.append("approved_by", this.nameId);

        formData.append("approved_sig", this.signature);

        await axios.post(
          `${API_BASE_URL}/passslip/${selectedApprove}/approve`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );

        await this.getPassSlips(true);

        this.popup = {
          show: true,
          type: "success",
          title: "Pass Slip Approved",
          message: "The pass slip has been successfully approved.",
        };
      } catch (error) {
        console.error(error);

        this.popup = {
          show: true,
          type: "error",
          title: "Approval Failed",
          message: "Unable to approve the pass slip. Please try again.",
        };
      }
    },
    handleScroll() {
      const container = this.$refs.scrollContainer;
      if (
        container.scrollTop + container.clientHeight >=
        container.scrollHeight - 100
      ) {
        console.log("scroll");
        // Near bottom, load more
        this.getPassSlips();
      }
    },
    async getPassSlips(reset = false) {
      try {
        if (reset) {
          this.passslips = [];
        }

        this.load = true;

        const params = {};

        if (this.searchQuery) {
          params.search = this.searchQuery;
        }

        const response = await axios.get(
          `${API_BASE_URL}/passslip/${this.nameId}/${this.selectedStatus}/${this.numberOfRows}/${this.passslips.length}`,
          {
            params,
          }
        );

        const existingIds = new Set(this.passslips.map((item) => item.id));

        const uniqueNewData = response.data.filter(
          (item) => !existingIds.has(item.id)
        );

        this.passslips = [...this.passslips, ...uniqueNewData];

        this.load = false;
      } catch (error) {
        this.load = false;
        console.error("Error fetching pass slips:", error);
      }
    },
    loadNames() {
      axios
        .get(`${API_BASE_URL}/get_names_json/`)
        .then((res) => {
          this.names = Array.isArray(res.data[0]) ? res.data.flat() : res.data;
          console.log(this.names);
        })
        .catch((err) => {
          console.error(err);
        });
    },
    getName(nameId) {
      const person = this.names.find((name) => name.name_id === nameId);

      if (!person) {
        return "";
      }

      return `${person.first_name} ${person.middle_init} ${person.last_name}`;
    },
    async showQRCode(passslip) {
      this.selectedPassSlip = passslip;

      const textToEncode = `
        MGBX PASS SLIP

        ID: ${passslip.id}
        Employee: ${this.getName(passslip.name_id)}
        Purpose: ${this.getDetails(passslip.details_id)} : ${passslip.details}
        Scheduled Date: ${passslip.scheduled_date} 
        Departure: ${passslip.departure_time || "N/A"}
        Arrival: ${passslip.arrival_time || "N/A"}
        Status: ${passslip.status}
        `.trim();

      try {
        this.qrCodeUrl = await QRCode.toDataURL(textToEncode);
        this.showQRModal = true;
      } catch (err) {
        console.error(err);
      }
    },

    closeQR() {
      this.showQRModal = false;
      this.qrCodeUrl = "";
      this.selectedPassSlip = {};
    },
    getStatusTitle(status) {
      switch (status) {
        case "approved":
          return "🟢 READY TO GO OUT";

        case "out":
          return "🟡 CURRENTLY OUT";

        case "returned":
          return "🔵 PASS SLIP COMPLETED";

        case "pending":
          return "🟠 WAITING FOR APPROVAL";

        case "disapproved":
          return "🔴 PASS SLIP DISAPPROVED";

        default:
          return "";
      }
    },

    getStatusMessage(status) {
      switch (status) {
        case "approved":
          return "This pass slip has been approved. Proceed to the guard for exit scanning.";

        case "out":
          return "The employee is currently outside. Scan this QR code upon returning.";

        case "returned":
          return "This pass slip has already been completed.";

        case "pending":
          return "Waiting for approval. The employee is not yet authorized to leave.";

        case "disapproved":
          return "This pass slip has been disapproved.";

        default:
          return "";
      }
    },
    getDetails(detailsId) {
      switch (Number(detailsId)) {
        case 1:
          return "To coordinate with";

        case 2:
          return "To attend meeting / appointment / invitation";

        case 3:
          return "To follow up / secure / submit documents";

        case 4:
          return "Others, please specify";

        default:
          return "";
      }
    },
  },
  watch: {
    selectedStatus() {
      this.getPassSlips(true); // Pass true to reset on status change
    },
  },
};
</script>

<style scoped>
h1 {
  color: #42b983;
}
.qr-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.75);

  display: flex;
  justify-content: center;
  align-items: center;

  z-index: 99999;

  animation: fadeIn 0.25s ease;
}
.status-actions{
  padding: 10px 25px;
  border: none;
  border-radius: 8px;
  background-color: #000000;
  color: white;
  font-size: 14px;
  cursor: pointer;
  margin: 5px;
  transition: all 0.3s ease;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
}
.qr-card {
  position: relative;

  background: white;

  width: 90%;
  max-width: 420px;

  border-radius: 20px;

  padding: 30px;

  text-align: center;

  animation: zoomIn 0.25s ease;
}

.qr-image {
  width: 260px;
  max-width: 100%;
  margin: 20px 0;
}

.close-btn {
  position: absolute;

  top: 20px;
  right: 20px;

  border: none;
  background: rgb(220, 20, 20);
  color: white;

  width: 35px;
  height: 35px;

  cursor: pointer;

  font-size: 20px;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

@keyframes zoomIn {
  from {
    transform: scale(0.8);
    opacity: 0;
  }

  to {
    transform: scale(1);
    opacity: 1;
  }
}
.passslip-confirm-overlay {
  position: fixed;
  inset: 0;

  background: rgba(0, 0, 0, 0.65);

  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);

  display: flex;
  justify-content: center;
  align-items: center;

  padding: 20px;

  z-index: 99999;
}

.passslip-confirm-box {
  width: 100%;
  max-width: 420px;

  background: #ffffff;

  border-radius: 22px;

  padding: 35px 30px;

  text-align: center;

  border-top: 5px solid #d4af37;

  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.55);

  animation: confirmPop 0.25s ease-out;
}

.confirm-icon {
  width: 75px;
  height: 75px;

  margin: 0 auto 20px;

  display: flex;

  justify-content: center;
  align-items: center;

  border-radius: 50%;

  background: #111;

  color: #d4af37;

  border: 3px solid #d4af37;

  font-size: 40px;

  font-weight: bold;
}

.passslip-confirm-box h3 {
  margin: 0 0 12px;

  color: #111;

  font-size: 24px;

  font-weight: 700;
}

.passslip-confirm-box p {
  color: #555;

  line-height: 1.5;

  font-size: 15px;

  margin-bottom: 25px;
}

.confirm-buttons {
  display: flex;

  gap: 15px;
}

.confirm-buttons button {
  flex: 1;

  padding: 14px;

  border-radius: 12px;

  font-size: 15px;

  font-weight: bold;

  cursor: pointer;

  transition: 0.3s;
}

.confirm-yes {
  background: #111;

  color: #d4af37;

  border: 2px solid #d4af37;
}

.confirm-no {
  background: white;

  color: #111;

  border: 2px solid #111;
}

.confirm-yes:hover {
  background: #d4af37;

  color: #111;
}

.confirm-no:hover {
  background: #111;

  color: white;
}

.passslip-form-popup-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.75);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
}

.passslip-form-popup {
  width: 380px;
  background: white;
  border-radius: 20px;
  padding: 35px;
  text-align: center;
  box-shadow: 0 25px 60px rgba(0, 0, 0, 0.5);
  animation: popupShow 0.3s ease;
}

.passslip-form-popup-icon {
  width: 70px;
  height: 70px;
  margin: 0 auto 20px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 40px;
  font-weight: bold;
}

.passslip-form-popup.success .passslip-form-popup-icon {
  background: #111;
  color: #d4af37;
  border: 3px solid #d4af37;
}

.passslip-form-popup.error .passslip-form-popup-icon {
  background: #111;
  color: #ff4d4d;
  border: 3px solid #ff4d4d;
}

.passslip-form-popup h3 {
  margin-bottom: 10px;
  color: #111;
  font-size: 24px;
}

.passslip-form-popup p {
  color: #555;
  margin-bottom: 25px;
}

.passslip-form-popup-button {
  width: 100%;
  padding: 13px;
  border: none;
  border-radius: 12px;
  background: #111;
  color: #d4af37;
  font-weight: bold;
  cursor: pointer;
}

.passslip-form-popup-button:hover {
  background: #d4af37;
  color: #111;
}

@keyframes popupShow {
  from {
    transform: scale(0.8);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

@keyframes confirmPop {
  from {
    transform: scale(0.85);

    opacity: 0;
  }

  to {
    transform: scale(1);

    opacity: 1;
  }
}

/* MOBILE */

@media (max-width: 480px) {
  .passslip-confirm-box {
    padding: 30px 20px;

    border-radius: 18px;
  }

  .confirm-buttons {
    flex-direction: column;
  }

  .confirm-buttons button {
    width: 100%;
  }

  .passslip-confirm-box h3 {
    font-size: 20px;
  }
}
/* Mobile */

@media (max-width: 600px) {
  .qr-card {
    width: 95%;
    padding: 20px;
  }

  .qr-image {
    width: 220px;
  }
}

@media print {
  .notprintable {
    display: none !important;
  }
}
</style>
