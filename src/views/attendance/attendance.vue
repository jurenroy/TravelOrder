<template>
  <div class="dtr-form">
    <h2>Daily Time Record for {{ getName(nameId) }}</h2>

    <div class="date-navigation">

  <button class="nav-btn" @click="changeDate(-1)">
    <span>←</span> <span class="hideitpls">Previous</span>
  </button>

  <div class="date-picker" @click="openDatePicker">

  <span class="calendar-icon">📅</span>

  <label>
    {{ formattedSelectedDate }}
  </label>

  <input 
    ref="dateInput"
    type="date"
    v-model="selectedDate"
    @change="fetchAttendance"
  />

</div>

  <button class="nav-btn" @click="changeDate(1)">
    <span class="hideitpls">Next</span> <span>→</span>
  </button>

</div>

    <!-- DTR Table Row with Buttons or Time -->
    <div class="dtr-table" v-if="!isMinimized">
      <div class="dtr-row">
        <div class="time-cell">
          <label>Morning In</label>
          <span v-if="times.amin">{{ formatTime(times.amin) }}</span>
          <!-- <button v-else @click="timeIn('amin')" :disabled="status !== 'amin'">Time In</button> -->
          <button v-else @click="timeIn('amin')" disabled>Time In</button>
        </div>

        <div class="time-cell">
          <label>Morning Out</label>
          <span v-if="times.amout">{{ formatTime(times.amout) }}</span>
          <!-- <button v-else @click="timeOut('amout')" :disabled="status !== 'amout'">Time Out</button> -->
          <button v-else @click="timeOut('amout')" disabled>Time Out</button>
        </div>

        <div class="time-cell">
          <label>Afternoon In</label>
          <span v-if="times.pmin">{{ formatTime(times.pmin) }}</span>
          <!-- <button v-else @click="timeIn('pmin')" :disabled="status !== 'pmin'">Time In</button> -->
          <button v-else @click="timeIn('pmin')" disabled>Time In</button>
        </div>

        <div class="time-cell">
          <label>Afternoon Out</label>
          <span v-if="times.pmout">{{ formatTime(times.pmout) }}</span>
          <!-- <button v-else @click="timeOut('pmout')" :disabled="status !== 'pmout'">Time Out</button> -->
          <button v-else @click="timeOut('pmout')" disabled>Time Out</button>
        </div>
      </div>
    </div>

    <!-- Minimize / Restore Button -->
    <div class="toggle-container">
      <button @click="toggleMinimize">
        {{ isMinimized ? "Restore" : "Minimize" }}
      </button>
    </div>

    <!-- Captcha Section -->
    <div v-if="captchaVisible" class="captcha-container">
      <p>Captcha: What is {{ captcha.num1 }} + {{ captcha.num2 }}?</p>
      <input v-model="captchaAnswer" type="number" placeholder="Enter your answer" />
      <button @click="verifyCaptcha">Verify</button>

      <!-- Error message if captcha fails -->
      <p v-if="captchaError" class="error-message">Incorrect answer. Please try again.</p>
    </div>

    <!-- Submit Button -->
    <!-- <button v-if="status !== 'waiting'" @click="submitAttendance" :disabled="captchaVisible">Submit</button> -->

    <!-- Success Message -->
    <div v-if="successMessage" class="success-message">
      <p>{{ successMessage }}</p>
    </div>

    <!-- Error Message -->
    <div v-if="errorMessage" class="error-message">
      <p>{{ errorMessage }}</p>
    </div>
  </div>
</template>

<script>
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import { API_BASE_URL } from "../../config"; //${API_BASE_URL}

export default {
  data() {
    const authStore = useAuthStore();
    return {
      names: {},
      status: "amin", // Initial status is 'amin'
      captchaVisible: false,
      captchaAnswer: "",
      captchaError: false,
      captcha: {
        num1: this.getRandomNumber(),
        num2: this.getRandomNumber(),
        answer: 0,
      },
      successMessage: "",
      errorMessage: "",
      nameId: authStore.name_id,
      selectedDate: this.getCurrentDate(),
      times: {
        amin: null,
        amout: null,
        pmin: null,
        pmout: null,
      },
      isMinimized: false,
    };
  },
  mounted() {
    this.fetchNames();
    this.fetchAttendance();
  },
  computed: {
  formattedSelectedDate() {
    const date = new Date(this.selectedDate);

    return date.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  },
},
  methods: {
    // Toggle Minimize
    toggleMinimize() {
      this.isMinimized = !this.isMinimized;
    },
    // Generate a random number between 1 and 100
    getRandomNumber() {
      return Math.floor(Math.random() * 100) + 1;
    },

    fetchNames() {
      axios
        .get(`${API_BASE_URL}/get_names_json`)
        .then((response) => {
          this.names = response.data;
        })
        .catch((error) => {
          console.error("Error fetching names:", error);
        });
    },
    getName(nameId) {
      const name = this.names[nameId - 1];
      if (name) {
        const { first_name, middle_init, last_name } = name;
        return `${first_name.toUpperCase()} ${middle_init.toUpperCase()} ${last_name.toUpperCase()}`;
      }
      return "Unknown";
    },
    formatTime(time) {
      if (!time) return "";
      const [h, m] = time.split(":");
      let hour = parseInt(h);
      const period = hour >= 12 ? "PM" : "AM";
      hour = hour % 12 || 12;
      return `${hour}:${m} ${period}`;
    },
    changeDate(days) {
  const date = new Date(this.selectedDate);
  date.setDate(date.getDate() + days);

  this.selectedDate = date.toISOString().split("T")[0];

  this.fetchAttendance();
},
openDatePicker() {
  this.$refs.dateInput.showPicker();
},
    // Fetch today's attendance data and update status accordingly
    async fetchAttendance() {
      try {
        const response = await axios.get(`${API_BASE_URL}/dtr/${this.nameId}/${this.selectedDate}`);
        const records = response.data.data;
        console.log(records)

        // Reset values
    this.times.amin = null;
    this.times.amout = null;
    this.times.pmin = null;
    this.times.pmout = null;


    records.forEach(record => {
  const time = record.timestamp.split(" ")[1];
  const minutes = this.timeToMinutes(time);

  // AM (before 12:00)
  if (minutes < 720) {
    if (!this.times.amin) {
      this.times.amin = time;
    } else if (!this.times.amout) {
      this.times.amout = time;
    }
  }

  // Lunch (12:00 - 1:00 PM)
  else if (minutes >= 720 && minutes <= 780) {
    if (!this.times.amout) {
      this.times.amout = time;
    } else if (!this.times.pmin) {
      this.times.pmin = time;
    }
  }

  // PM (after 1:00 PM)
  else {
    if (!this.times.pmin) {
      this.times.pmin = time;
    } else if (!this.times.pmout) {
      this.times.pmout = time;
    }
  }
});


    // Determine next status
    if (!this.times.amin) {
      this.status = "amin";
    }
    else if (!this.times.amout) {
      this.status = "amout";
    }
    else if (!this.times.pmin) {
      this.status = "pmin";
    }
    else if (!this.times.pmout) {
      this.status = "pmout";
    }
    else {
      this.status = "waiting";
    }


  } catch (error) {
    console.error(error);
    this.errorMessage = "No attendance recorded today.";
  }
},
timeToMinutes(time) {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
},
    // Get today's date in YYYY-MM-DD format
    getCurrentDate() {
      const now = new Date();

  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const year = parts.find(p => p.type === "year").value;
  const month = parts.find(p => p.type === "month").value;
  const day = parts.find(p => p.type === "day").value;

  return `${year}-${month}-${day}`;
    },

    // Time In logic (AM or PM)
    timeIn(status) {
      this.status = status;
      // if (!this.captchaVisible) {
      //   this.startCaptcha();
      // }
      this.submitAttendance();
    },

    // Time Out logic (AM or PM)
    timeOut(status) {
      this.status = status;
      // if (!this.captchaVisible) {
      //   this.startCaptcha();
      // }
      this.submitAttendance();
    },

    // Show the captcha challenge when user tries to time-in/out
    startCaptcha() {
      this.captchaVisible = true;
      this.captchaError = false;
    },

    // Verify the captcha entered by the user
    verifyCaptcha() {
      if (parseInt(this.captchaAnswer) === this.captcha.num1 + this.captcha.num2) {
        this.captchaVisible = false;
        this.submitAttendance();
      } else {
        this.captchaError = true;
      }
    },

    // Submit the attendance (send POST request)
    async submitAttendance() {
      const data = {
        name_id: parseInt(this.nameId), // Use name_id from authStore
        status: this.status,
      };

      try {
        // Send POST request to save the attendance record
        const response = await axios.post(`${API_BASE_URL}/dtr`, data);

        // Display success message and reset the form
        this.successMessage = response.data.message;
        this.resetForm();
      } catch (error) {
        // Handle error from server (display error message)
        this.errorMessage = error.response?.data?.message || "Something went wrong. Please try again.";
      }
    },

    // Reset form after submission
    resetForm() {
      this.status = "amin"; // Reset status to 'amin' for next action
      this.captchaVisible = false; // Hide captcha
      this.captchaAnswer = ""; // Clear captcha input
      this.successMessage = ""; // Clear success message
      this.fetchAttendance(); // Refetch attendance after submission to get the updated status and time
    },
  },
};
</script>

<style scoped>
/* DATE NAVIGATION */

.date-navigation {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  margin: 20px 0;
}


/* BUTTON STYLE */

.nav-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;

  background: #111;
  color: #d4af37;

  border: 2px solid #d4af37;
  border-radius: 12px;

  padding: 12px 22px;

  font-size: 15px;
  font-weight: 700;

  cursor: pointer;

  transition: all .25s ease;
}


.nav-btn:hover {
  background: #534515;
  color: #111;

  transform: translateY(-3px);
}


/* DATE BOX */

.date-picker {
  position: relative;

  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;

  background: white;

  border: 2px solid #d4af37;
  border-radius: 14px;

  padding: 6px 12px;

  min-width: 250px;

  cursor: pointer;

  box-shadow: 0 5px 15px rgba(0,0,0,.15);

  transition: .2s ease;
}


.date-picker:hover {
  transform: translateY(-3px);
  background: #fff8dc;
}


.date-picker label {
  color: #111;
  font-size: 20px;
  font-weight: 700;
  cursor: pointer;
}


.calendar-icon {
  font-size: 22px;
}


.date-picker input {

  position: absolute;

  width: 1px;
  height: 1px;

  opacity: 0;

}
.dtr-form {
  max-width: 1000px;
  margin: 0 auto;
  padding: 24px;
  background: #d4af37;
  color: #fff;
  border-radius: 12px;
}

.dtr-form h2 {
  text-align: center;
  color: #000;
  margin-top: -10px;
  font-weight: 600;
}

/* TABLE */
.dtr-table {
  width: 100%;
}

.dtr-row {
  display: flex;
  gap: 20px;
}

/* CARD */
.time-cell {
  flex: 1;
  background: #ffffff;
  border: 1px solid #d4af37;
  border-radius: 10px;
  padding: 20px;
  text-align: center;
  transition: transform 0.2s ease;
}

.time-cell:hover {
  transform: translateY(-4px);
}

.time-cell label {
  display: block;
  color: #000000;
  margin-bottom: 12px;
  font-size: 14px;
  letter-spacing: 1px;
}

/* TIME DISPLAY */
.time-cell span {
  display: block;
  font-size: 28px;
  font-weight: 600;
  color: #000000;
}

/* BUTTON */
button {
  width: 100%;
  padding: 12px;
  background: #d4af37;
  color: #000;
  border: none;
  border-radius: 6px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
}

button:hover {
  background: #b8962e;
}

button:disabled {
  background: #555;
  color: #999;
  cursor: not-allowed;
}

/* MESSAGES */
.success-message,
.error-message {
  margin-top: 20px;
  padding: 12px;
  border-radius: 6px;
  text-align: center;
}

.success-message {
  background: #111;
  color: #d4af37;
  border: 1px solid #d4af37;
}

.error-message {
  background: #111;
  color: #ff6b6b;
  border: 1px solid #ff6b6b;
}

/* MOBILE RESPONSIVE */
@media (max-width: 768px) {
  .dtr-form h2 {
    margin-top: -20px;
  }

  .dtr-row {
    flex-direction: column;
  }

  .time-cell span {
    font-size: 20px;
  }

  .time-cell {
    height: 50%;
  }
<<<<<<< HEAD
  .hideitpls{
    display: none;
  }
=======
>>>>>>> b772af997aef4574fab272976b165258eb214343
}
@media print {
  .dtr-table,
  .dtr-form {
    display: none !important;
  }
}
</style>
