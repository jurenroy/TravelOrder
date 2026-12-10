<template>
  <div class="passslip-form-page">
    <div class="passslip-form-card">
      <div class="passslip-form-header">
        <h2>Pass Slip Request</h2>
        <p style="margin-bottom: -30px;">Create a new request</p>
      </div>

      <form @submit.prevent="save" class="passslip-form-body">
        <div class="passslip-form-group">
          <label>Name</label>

          <select v-model="form.name_id" required>
            <option value="">Select Name</option>

            <option
              v-for="person in names"
              :key="person.name_id"
              :value="person.name_id"
            >
              {{ person.first_name }} {{ person.middle_init }}
              {{ person.last_name }}
            </option>
          </select>
        </div>

        <div class="passslip-form-group">
          <label>Purpose</label>

          <select v-model="form.details_id" required>
            <option value="">Select Purpose</option>
            <option value="1">To coordinate with</option>
            <option value="2">To attend meeting /appointment/invitation</option>
            <option value="3">To follow up/secure/submit documents</option>
            <option value="4">Others, please specify</option>
          </select>
        </div>

        <div class="passslip-form-group">
          <label>Purpose Details</label>

          <input
            type="text"
            v-model="form.details"
            placeholder="Enter purpose details"
            required
          />
        </div>

        <div class="date-field">
          <label> Scheduled Date </label>

          <input type="date" v-model="form.scheduled_date" />
        </div>

        <button class="passslip-form-button">Create Pass Slip</button>
      </form>
      <div v-if="popup.show" class="passslip-form-popup-overlay">
        <div class="passslip-form-popup" :class="popup.type">
          <div class="passslip-form-popup-icon">
            <span v-if="popup.type === 'success'">✓</span>
            <span v-else>!</span>
          </div>

          <h3>{{ popup.title }}</h3>

          <p>{{ popup.message }}</p>

          <button
            class="passslip-form-popup-button"
            @click="popup.show = false"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";
import passslipService from "@/services/passslip";
import { useAuthStore } from "@/store/auth";
import { API_BASE_URL } from "@/config";

export default {
  data() {
    const authStore = useAuthStore();

    return {
      nameId: authStore.name_id,

      names: [],

      form: {
        name_id: "",
        details: "",
        details_id: "",
        scheduled_date: "",
        signature: authStore.signature,
      },
      popup: {
        show: false,
        type: "success",
        title: "",
        message: "",
      },
    };
  },

  methods: {
    loadNames() {
      if (this.nameId) {
        axios
          .get(`${API_BASE_URL}/get_names_json/${this.nameId}`)
          .then((res) => {
            this.names = [res.data];

            this.form.name_id = res.data.name_id;
          });
      } else {
        axios.get(`${API_BASE_URL}/get_names_json`).then((res) => {
          this.names = res.data;
        });
      }
    },

    save() {
      passslipService
        .create(this.form)
        .then(() => {
          this.popup = {
            show: true,
            type: "success",
            title: "Pass Slip Created",
            message: "Your pass slip request has been successfully submitted.",
          };

          this.form = {
            name_id: this.nameId || "",
            purpose: "",
            destination: "",
          };
          this.$emit("created");
        })
        .catch((error) => {
          console.log(error);
          this.popup = {
            show: true,
            type: "error",
            title: "Creation Failed",
            message: "Unable to create pass slip. Please try again.",
          };
        });
    },
  },

  mounted() {
    this.loadNames();
  },
};
</script>

<style scoped>
.passslip-form-page {
  background: transparent;
  display: flex;
  justify-content: center;
  align-items: center;
}

.passslip-form-card {
  background: #ffffff;
  border-radius: 20px;
  overflow: hidden;
  border: solid black 2px;
  margin-bottom: 70px;
}

.passslip-form-header {
  background: #111;
  color: white;
  padding: 35px;
  border-bottom: 4px solid #d4af37;
}

.passslip-form-header h2 {
  margin: 0;
  color: #d4af37;
  font-weight: 700;
  letter-spacing: 1px;
}

.passslip-form-header p {
  margin-top: 10px;
  color: #ccc;
}

.passslip-form-body {
  padding: 35px;
}

.passslip-form-group {
  margin-bottom: 25px;
}

.passslip-form-group label {
  display: block;
  margin-bottom: 8px;
  color: #111;
  font-weight: 600;
}

.passslip-form-group input,
.passslip-form-group textarea {
  width: 100%;
  padding: 14px;
  border: 1px solid #ddd;
  border-radius: 10px;
  font-size: 15px;
  outline: none;
  transition: 0.3s;
}

.passslip-form-group textarea {
  height: 120px;
  resize: none;
}

.passslip-form-group input:focus,
.passslip-form-group textarea:focus {
  border-color: #d4af37;
  box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.2);
}

.passslip-form-button {
  width: 100%;
  padding: 15px;
  background: #111;
  color: #d4af37;
  border: 2px solid #d4af37;
  border-radius: 12px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: 0.3s;
}

.passslip-form-button:hover {
  background: #d4af37;
  color: #111;
}

.passslip-form-group select {
  width: 100%;
  padding: 14px;
  border: 1px solid #ddd;
  border-radius: 10px;
  font-size: 15px;
  outline: none;
  background: white;
}

.passslip-form-group select:focus {
  border-color: #d4af37;
  box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.2);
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

.date-field {
  margin-bottom: 25px;
}

.date-field label {
  display: block;
  margin-bottom: 8px;
  color: #111;
  font-weight: 600;
}

.date-field input {
  width: 100%;
  padding: 14px;
  border: 1px solid #ddd;
  border-radius: 10px;
  font-size: 15px;
  font-family: Arial, Helvetica, sans-serif;
  color: #111;
  background: white;
  outline: none;
  transition: 0.3s;
  box-sizing: border-box;
}

/* when clicking the calendar */
.date-field input:focus {
  border-color: #d4af37;

  box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.2);
}

/* calendar icon */
.date-field input::-webkit-calendar-picker-indicator {
  cursor: pointer;

  filter: invert(0.2);
}
</style>
