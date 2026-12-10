<template>
  <div class="qr-overlay">
    <div class="qr-card">
      <button
        @click="closeScanner"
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

      <!-- hidden keyboard scanner input -->
      <input
        ref="scannerInput"
        v-model="scanText"
        @input="scannerTyping"
        class="scanner-input"
      />

      <!-- Waiting -->
      <div v-if="!selectedPassSlip" class="waiting">
        <div v-if="!isScanning">
          <h3>📷 Waiting for Scan</h3>

          <p>Scan employee pass slip</p>
        </div>

        <p v-if="isScanning" class="scannerloader">
          <span>Scanning</span>
        </p>
      </div>

      <!-- Result -->
      <div v-if="selectedPassSlip">
        <h3>
          {{ selectedPassSlip.employee }}
        </h3>

        <p>
          <b>Scheduled Date:</b>
          {{ selectedPassSlip.scheduled_date }}
        </p>

        <p>
          <b>Purpose:</b>
          {{ selectedPassSlip.purpose }}
        </p>

        <p>
          <b>Status:</b>
          {{ selectedPassSlip.status }}
        </p>

        <h2>
          {{ getStatusTitle(selectedPassSlip.status) }}
        </h2>

        <p>
          {{ getStatusMessage(selectedPassSlip.status) }}
        </p>

        <button v-if="action" class="confirm-btn" @click="openConfirmPopup">
          {{ action }}
        </button>
      </div>
    </div>
  </div>
  <!-- CONFIRM OUT PURPOSE POPUP -->
  <div v-if="showPurposePopup" class="passslip-confirm-overlay">
    <div class="passslip-confirm-box">
      <div class="confirm-icon">🚪</div>

      <h3>Confirm Exit</h3>

      <p>Please select the purpose type before confirming.</p>

      <select
        v-model="selectedPurposeType"
        style="
          width: 100%;
          padding: 12px;
          border-radius: 10px;
          border: 1px solid #ccc;
          margin-bottom: 20px;
          font-size: 16px;
        "
      >
        <option value="" disabled>Select Purpose</option>

        <option value="official">Official</option>

        <option value="personal">Personal</option>
      </select>

      <div class="confirm-buttons">
        <button class="confirm-yes" @click="confirmAction">CONFIRM</button>

        <button class="confirm-no" @click="closeScanner">CANCEL</button>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";
import { API_BASE_URL } from "@/config";
import { useAuthStore } from "@/store/auth";
export default {
  name: "PassSlipScanner",

  emits: ["created", "close"],

  data() {
    const authStore = useAuthStore();
    return {
      scanText: "",

      scanTimer: null,
      isScanning: false,
      selectedPassSlip: null,

      action: "",
      nameId: authStore.name_id,
      signature: authStore.signature,

      showPurposePopup: false,
      selectedPurposeType: "",
    };
  },

  mounted() {
    this.focusScanner();
  },

  methods: {
    openConfirmPopup() {
      if (this.action === "CONFIRM OUT") {
        this.showPurposePopup = true;

        return;
      }

      this.confirmAction();
    },
    focusScanner() {
      this.$nextTick(() => {
        this.$refs.scannerInput?.focus();
      });
    },

    scannerTyping() {
      // first character received
      if (!this.isScanning) {
        this.isScanning = true;
      }

      clearTimeout(this.scanTimer);

      this.scanTimer = setTimeout(() => {
        if (this.scanText.length > 5) {
          this.processScan();
        }
      }, 300);
    },

    processScan() {
      console.log("SCANNED:", this.scanText);

      this.isScanning = false;

      this.parseQR(this.scanText);

      this.scanText = "";
    },

    getValue(text, key) {
      const regex = new RegExp(
        key + ":\\s*(.*?)\\s+(?=[A-Z][a-z]+:|Status:|$)"
      );

      const match = text.match(regex);

      return match ? match[1] : "";
    },

    parseQR(text) {
      const statusMatch = text.match(/Status:\s*(\w+)/);

      const status = statusMatch ? statusMatch[1].toLowerCase() : "";

      this.selectedPassSlip = {
        id: this.getValue(text, "ID"),

        employee: this.getValue(text, "Employee"),

        purpose: this.getValue(text, "Purpose"),

        scheduled_date: this.getValue(text, "Scheduled Date"),

        status,
      };

      this.setAction(status);
    },

    setAction(status) {
      switch (status) {
        case "approved":
          this.action = "CONFIRM OUT";

          break;

        case "out":
          this.action = "CONFIRM RETURN";

          break;

        default:
          this.action = "";
      }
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

    async confirmAction() {
      if (this.action === "CONFIRM OUT" && !this.selectedPurposeType) {
        alert("Please select Official or Personal.");
        return;
      }
      try {
        const payload = {
          scanned_by: this.nameId,

          scanned_sig: this.signature,

          time: new Date().toISOString(),

          token: this.selectedPassSlip.id,

          purpose:
            this.action === "CONFIRM OUT" ? this.selectedPurposeType : null,
        };

        console.log("Sending scan:", payload);

        const response = await axios.post(
          `${API_BASE_URL}/passslip/scan`,

          payload
        );

        this.showPurposePopup = false;
        this.selectedPurposeType = "";

        this.$emit("close");
        this.$emit(
          "close",

          {
            action: this.action,

            passSlip: this.selectedPassSlip,

            response: response.data,
          }
        );

        this.closeScanner();
      } catch (error) {
        console.error("Scan error:", error);

        alert(error.response.data.message);
      }
    },

    closeScanner() {
      this.$emit("close");
    },
  },
};
</script>

<style scoped>
.qr-overlay {
  position: fixed;

  inset: 0;

  background: rgba(0, 0, 0, 0.75);

  display: flex;

  justify-content: center;

  align-items: center;

  z-index: 99999;
}

.qr-card {
  position: relative;

  background: white;

  color: #222;

  width: 90%;

  max-width: 420px;

  border-radius: 20px;

  padding: 30px;

  text-align: center;

  animation: zoomIn 0.25s ease;
}

.scanner-input {
  position: absolute;

  opacity: 0;

  pointer-events: none;
}

.close-btn {
  position: absolute;

  top: 15px;

  right: 15px;

  background: #dc1414;

  color: white;

  border: none;

  width: 35px;

  height: 35px;

  border-radius: 50%;

  font-size: 20px;
}

.confirm-btn {
  width: 100%;

  padding: 15px;

  margin-top: 20px;

  background: #00c853;

  color: white;

  border: none;

  border-radius: 15px;

  font-size: 18px;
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

@media (max-width: 600px) {
  .qr-card {
    width: 95%;

    padding: 20px;
  }
}
.scannerloader {
  max-width: fit-content;

  margin: 30px auto;

  color: rgb(40, 40, 40);

  font-size: 45px;

  font-style: italic;

  font-weight: 600;

  position: relative;
}

.scannerloader span {
  animation: cut 2s infinite;

  transition: 1s;
}

.scannerloader::after {
  position: absolute;

  content: "";

  width: 100%;

  height: 6px;

  border-radius: 4px;

  background-color: #ff828291;

  top: 0;

  filter: blur(10px);

  animation: scan 2s infinite;

  left: 0;
}

.scannerloader::before {
  position: absolute;

  content: "";

  width: 100%;

  height: 5px;

  border-radius: 4px;

  background-color: #ff8282;

  top: 0;

  animation: scan 2s infinite;

  left: 0;

  filter: opacity(0.9);
}

@keyframes scan {
  0% {
    top: 0px;
  }

  25% {
    top: 54px;
  }

  50% {
    top: 0px;
  }

  75% {
    top: 54px;
  }
}

@keyframes cut {
  0% {
    clip-path: inset(0 0 0 0);
  }

  25% {
    clip-path: inset(100% 0 0 0);
  }

  50% {
    clip-path: inset(0 0 100% 0);
  }

  75% {
    clip-path: inset(0 0 0 0);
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
</style>
