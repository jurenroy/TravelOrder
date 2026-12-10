<template>
  <div class="a4-containerz hiding-class">
    <div class="dtrx-container">
      <div class="dtrx-form" v-for="copy in copies" :key="copy.type" v-if="allDays.length">
        <!-- TOP LINE -->
        <div class="dtrx-topline">
          <span style="font-size: 9px">Civil Service Form No. 48</span>
          <span style="font-size: 10px">>>> {{ copy.type }} COPY</span>
        </div>

        <!-- HEADER -->
        <div class="dtrx-header" style="margin-top: -20px; margin-bottom: -20px">
          <div class="dtrx-logo">
            <img :src="mgblogo" alt="MGB Logo" style="height: 80px" />
          </div>
          <div class="dtrx-header-text">
            <div class="dtrx-agency">MINES AND GEOSCIENCES BUREAU - 10</div>
            <div class="dtrx-title">DAILY TIME RECORD</div>
          </div>
        </div>

        <!-- NAME -->
        <div class="dtrx-name-line">
          <span class="dtrx-employee-name">{{ name }}</span>
        </div>

        <!-- MONTH -->
        <div class="dtrx-month-line" style="font-size: 10px">
          <span>For the month of</span>
          <span class="dtrx-month">{{ formattedMonthYear }}</span>
        </div>
        <div>
          <!-- HOURS -->
          <div class="dtrx-hours-block" style="font-size: 10px">
            <div>Official hours for arrival and departure</div>
            <div class="dtrx-hours-right">
              <div class="dtrx-hours-row">
                <span>Regular days</span>
                <span class="dtrx-hours-box">{{ regularDaysCount() }}</span>
              </div>
              <div class="dtrx-hours-row">
                <span>Saturdays</span>
                <span class="dtrx-hours-box">{{ saturdaysCount() }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- TABLE -->
        <div>
          <table class="dtrx-table">
            <tbody>
              <tr style="font-size: 10px">
                <th class="dtrx-col-day" style="font-size: 10px">Day</th>
                <th colspan="2" style="font-size: 10px">A M</th>
                <th colspan="2" style="font-size: 10px">P M</th>
                <th colspan="2" style="font-size: 10px">REMARKS IN MINUTES</th>
              </tr>
              <tr>
                <th style="font-size: 10px">Date</th>
                <th style="font-size: 10px; width: 60px">Arrival</th>
                <th style="font-size: 10px; width: 30px">Departure</th>
                <th style="font-size: 10px; width: 60px">Arrival</th>
                <th style="font-size: 10px; width: 30px">Departure</th>
                <th style="font-size: 10px">T</th>
                <th style="font-size: 10px">U</th>
              </tr>

              <!-- Iterating through the days and times -->

              <tr v-for="(day, index) in allDays" :key="index">
                <td class="day-cell">
                  <div class="day-content">
                  <span class="numDays">{{ formatDate(day.date) }}</span>
                  <span class="numDays">{{ getDayOfWeek(day.date) }}</span>
                  </div>
                </td>
                <td class="time-cell">
                  {{ getTimeForDay(day.date, "amin") }}

                  <img
                    v-if="getStatusForDay(day.date, 'amin')"
                    :src="getStatusForDay(day.date, 'amin')"
                    alt="Status"
                    class="dtrx-signature-img2"
                  />
                </td>

                <td class="time-cell">
                  {{ getTimeForDay(day.date, "amout") }}
                
                  <img
                    v-if="getStatusForDay(day.date, 'amout')"
                    :src="getStatusForDay(day.date, 'amout')"
                    alt="Status"
                    class="dtrx-signature-img2"
                  />
                </td>

                <td class="time-cell">
                  {{ getTimeForDay(day.date, "pmin") }}
                
                  <img
                    v-if="getStatusForDay(day.date, 'pmin')"
                    :src="getStatusForDay(day.date, 'pmin')"
                    alt="Status"
                    class="dtrx-signature-img2"
                  />
                </td>

                <td class="time-cell">
                  {{ getTimeForDay(day.date, "pmout") }}
                
                  <img
                    v-if="getStatusForDay(day.date, 'pmout')"
                    :src="getStatusForDay(day.date, 'pmout')"
                    alt="Status"
                    class="dtrx-signature-img2"
                  />
                </td>
                <td :style="{ fontSize: isRSO(day.date) ? '0.6rem' : '0.4rem' }">{{ hasAttendance(day.date) ? (getTardinessForDay(day.date) || "--") : (getTardinessForDay(day.date) || "--") }}</td>
                <!-- Placeholder for remarks -->
                <td :style="{ fontSize: isRSO(day.date) ? '0.6rem' : '0.4rem' }">{{ hasAttendance(day.date) ? (getUndertimeForDay(day.date) || "--") : (getUndertimeForDay(day.date) || "--")}}</td>
                <!-- Placeholder for remarks -->
              </tr>
            </tbody>
          </table>
        </div>

        <!-- CERTIFICATION -->
        <div class="dtrx-certification">
          <p style="text-align: center; font-weight: bold; margin-top: -20px;">
            I certify on my honor that the above is a true and correct report of the hours work performed, record of which was daily at the time of arrival and departure from office.
          </p>
          <br />

          <div class="dtrx-signature-wrapper">

    <!-- FLOATING SIGNATURE -->
    <div
        v-if="signature"
        class="dtrx-esign"
        style="left: 50%; top: -35px; transform: translateX(-50%);"
    >
        <img
            :src="signatureUrl"
            class="dtrx-signature-img"
        />

        <div class="dtrx-signature-time">
        <span>{{ formatDateNew(signaturetime) }}</span>
        <span>{{ formatTimeNew(signaturetime) }}</span>
    </div>
    </div>


</div>
          <div class="dtrx-line"></div>
          <div class="dtrx-label">Signature</div>

          <div class="dtrx-verified-block" style="margin-top: -20px; margin-bottom: -20px;">
            <div class="dtrx-verify-equals">========================================================</div>
            <div class="dtrx-verify-text">VERIFIED as to the prescribed office hours</div>
          </div>
<!-- APPROVAL E-SIGNATURE -->
<div class="dtrx-signature-wrapper">

    <!-- FLOATING APPROVAL -->
    <div
        v-if="approve"
        class="dtrx-esign"
        style="left: 50%; top: 20px; transform: translateX(-50%);"
    >
        <img
            :src="approveUrl"
            class="dtrx-signature-img"
        />

        <div class="dtrx-signature-time">
        <span>{{ formatDateNew(approvetime) }}</span>
        <span>{{ formatTimeNew(approvetime) }}</span>
    </div>
    </div>

</div>

          <div class="dtrx-line" style="margin-top: 50px;"></div>
          <div class="dtrx-label">In Charge</div>
        </div>
      </div>
      <img
        v-if="qrCodeUrl"
        :src="qrCodeUrl"
        alt="QR Code"
        class="certificate-qr"
        style="
          width: 90px;
          height: 90px;
          position: fixed;
          left: 0;
          bottom: 0;
          z-index: 5;
        "
      />

      <img
        v-if="qrCodeUrl"
        :src="imageSrc"
        alt="Image"
        class="centz"
        style="
          width: 60px;
          height: auto;
          position: fixed;
          left: 0;
          bottom: 0;
          z-index: 6;
          margin-left: 20px;
          margin-bottom: 15px;
        "
        @contextmenu.prevent
      />
    </div>
  </div>
</template>

<script>
import mgblogz from "../../assets/mgbx.png";
import axios from "axios";
import { API_BASE_URL } from "@/config";
import QRCode from "qrcode";
import mgbx from "../../assets/mgbx.png";
import Signature from "@/components/signature.vue";

export default {
  name: "DTRXForm",
  props: {
    dtrvalues: { type: [Array, Object], required: true },
    name: { type: String, required: true },
  },
  data() {
    return {
      mgblogo: mgblogz,
      copies: [{ type: "ORIGINAL" }, { type: "DUPLICATE" }],
      allDays: [],
      dtrData: [],
      remarks: [],
      qrCodeUrl: "",
      imageSrc: mgbx,
      signature: '',
      signaturetime: '',
      approve: '',
      approvetime: '',
    };
  },
  computed: {
    formattedMonthYear() {
      if (!this.dtrvalues.start_date) return "";
      const date = new Date(this.dtrvalues.start_date);
      return date.toLocaleString("default", { month: "long", year: "numeric" });
    },
    signatureUrl() {
        return `${API_BASE_URL}/storage/${this.signature}`;
    },
    approveUrl() {
        return `${API_BASE_URL}/storage/${this.approve}`;
    },
    
    // Count the number of regular weekdays (Mon-Fri)
    // regularDaysCount() {
    //   return this.allDays.length.toFixed(2);
    // },

    // // Count the number of Saturdays
    // saturdaysCount() {
    //   const count = this.allDays.filter((day) => {
    //     const dayOfWeek = new Date(day.date).getDay();
    //     return dayOfWeek === 6; // 6=Sat
    //   }).length;
    //   return count.toFixed(2);
    // },
  },
  methods: {
    hasAttendance(date) {
    return (
        this.getTimeForDay(date, "amin") !== "--" ||
        this.getTimeForDay(date, "amout") !== "--" ||
        this.getTimeForDay(date, "pmin") !== "--" ||
        this.getTimeForDay(date, "pmout") !== "--"
    );
},
    formatDateNew(datetime) {
    if (!datetime) return '';

    const date = new Date(datetime);

    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    const yyyy = date.getFullYear();

    return `${mm}/${dd}/${yyyy}`;
},

formatTimeNew(datetime) {
    if (!datetime) return '';

    const date = new Date(datetime);

    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');
    const ss = String(date.getSeconds()).padStart(2, '0');

    return `${hh}:${mm}:${ss}`;
},

    async generateQRCode() {
      const textToEncode = `MGBX CERTIFICATE OF APPEARANCE
COA NO. ${this.coa}`;

      try {
        this.qrCodeUrl = await QRCode.toDataURL(textToEncode);
      } catch (err) {
        console.error("QR Code generation failed:", err);
      }
    },
    regularDaysCount() {
      return this.allDays.length.toFixed(2);
    },
    saturdaysCount() {
      const count = this.allDays.filter((day) => {
        const dayOfWeek = new Date(day.date).getDay();
        return dayOfWeek === 6; // 6=Sat
      }).length;
      return count.toFixed(2);
    },
    formatDate(dateStr) {
      if (!dateStr) return "";
      const date = new Date(dateStr);
      return date.getDate();
    },
    formatTime(time) {
      if (!time) return "--";
      const [hour, minute] = time.split(":");
      const period = hour >= 12 ? "pm" : "am";
      const formattedHour = hour % 12 || 12; // Convert 0 to 12 for AM times
      return `${formattedHour}:${minute} ${period}`;
    },
    getDayOfWeek(dateStr) {
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const date = new Date(dateStr);
      return days[date.getDay()];
    },
    // Generate all days between the start and end dates
    generateAllDays() {
      const start = new Date(this.dtrvalues.start_date);
      const end = new Date(this.dtrvalues.end_date);

      const days = [];

      //console.log(start, end);

      while (start <= end) {
        days.push({
          date: start.toISOString().split("T")[0], // Get date as YYYY-MM-DD
        });
        start.setDate(start.getDate() + 1); // Increment by 1 day
      }

      this.allDays = days;
    },
  
    getTimeForDay(date, timeType) {

  const records = this.dtrData
    .filter(item => item.date === date)
    .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

  const times = {
    amin: null,
    amout: null,
    pmin: null,
    pmout: null,
  };

  const amRecords = [];
  const lunchRecords = [];
  const pmRecords = [];


  records.forEach(record => {
    const time = record.timestamp.split(" ")[1];
    const minutes = this.timeToMinutes(time);

    if (minutes < 720) { // before 12:00
      amRecords.push(record);
    } 
    else if (minutes >= 720 && minutes <= 780) { // 12:00 - 13:00
      lunchRecords.push(record);
    } 
    else { // after 13:00
      pmRecords.push(record);
    }
  });


  // Earliest before 12 = AM IN
  if (amRecords.length) {
    times.amin = this.formatTime(
      amRecords[0].timestamp.split(" ")[1]
    );
  }


  // Earliest 12-13 = AM OUT
  if (lunchRecords.length) {
    times.amout = this.formatTime(
      lunchRecords[0].timestamp.split(" ")[1]
    );

    // Latest 12-13 = PM IN
    times.pmin = this.formatTime(
      lunchRecords[lunchRecords.length - 1].timestamp.split(" ")[1]
    );
  }

  // No AM and no Lunch records, use first PM as PM IN
  else if (
    amRecords.length === 0 &&
    lunchRecords.length === 0 &&
    pmRecords.length > 1
  ) {
    times.pmin = this.formatTime(
      pmRecords[0].timestamp.split(" ")[1]
    );
  }

  // Latest after 13 = PM OUT
  if (pmRecords.length) {
    times.pmout = this.formatTime(
      pmRecords[pmRecords.length - 1].timestamp.split(" ")[1]
    );
  }


  return times[timeType] || "--";
},
timeToMinutes(time) {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
},
    // Get tardiness for a specific date, if available
    getTardinessForDay(date) {
      const remark = this.remarks.find((remark) => remark.date === date);
      return remark ? remark.tardiness : null; // Return null if no remark
    },

    // Get undertime for a specific date, if available
    getUndertimeForDay(date) {
      const remark = this.remarks.find((remark) => remark.date === date);
      return remark ? remark.undertime : null; // Return null if no remark
    },
    getStatusForDay(date, timeType) {
  const records = this.dtrData
    .filter(item => item.date === date)
    .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

  let record = null;

  if (timeType === "amin") {
    record = records.filter(item => {
      const minutes = this.timeToMinutes(item.timestamp.split(" ")[1]);
      return minutes < 720;
    })[0];
  }

  else if (timeType === "amout") {
    record = records.filter(item => {
      const minutes = this.timeToMinutes(item.timestamp.split(" ")[1]);
      return minutes >= 720 && minutes <= 780;
    })[0];
  }

  else if (timeType === "pmin") {
    const lunchRecords = records.filter(item => {
      const minutes = this.timeToMinutes(item.timestamp.split(" ")[1]);
      return minutes >= 720 && minutes <= 780;
    });

    record = lunchRecords[lunchRecords.length - 1];
  }

  else if (timeType === "pmout") {
    const pmRecords = records.filter(item => {
      const minutes = this.timeToMinutes(item.timestamp.split(" ")[1]);
      return minutes > 780;
    });

    record = pmRecords[pmRecords.length - 1];
  }

  // Only return image if this particular record has a status
  if (!record || !record.status || record.status.trim() === "") {
    return "";
  }

  const status = record.status;

  return `${API_BASE_URL}/storage/${status}`;
},
    isRSO(date) {
  const tardiness = this.getTardinessForDay(date);
  const undertime = this.getUndertimeForDay(date);

  return [tardiness, undertime].some(value =>
    typeof value === "string" && value.toLowerCase() === "rso"
  );
},
    async fetchAttendance() {
      this.errorMessage = null;
      this.dtrData = [];
      this.remarks = [];

      try {
        const response = await axios.get(
            `${API_BASE_URL}/dtrform/${this.dtrvalues.id}`
        );
        this.dtrData = response.data.dtr_days;
        this.remarks = response.data.remarks;
              
        this.signature = response.data.dtr.signature;
        this.signaturetime = response.data.dtr.signaturetime;
        this.approve = response.data.dtr.approve;
        this.approvetime = response.data.dtr.approvetime;   
      } catch (error) {
        console.error(error);
        this.errorMessage = "Unable to retrieve DTR data.";
      }
    },
    formatDateTime(datetime) {
    if (!datetime) return '';

    const date = new Date(datetime);

    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    const yyyy = date.getFullYear();

    const hh = String(date.getHours()).padStart(2, '0');
    const min = String(date.getMinutes()).padStart(2, '0');
    const ss = String(date.getSeconds()).padStart(2, '0');

    return `${mm}/${dd}/${yyyy} ${hh}:${min}:${ss}`;
},
  },
  async mounted() {
        // this.fetchAttendance();
    if (this.dtrvalues && this.dtrvalues.start_date && this.dtrvalues.end_date) {
      this.fetchAttendance();
    }
    // console.log("BIM2 from pdf.vue");
    // console.log("This is dtrvalues from pdf.vue OBJECTS", this.dtrvalues);
    // console.log("IMONG NGALAN from pdf.vue", this.name);
    // console.log("TIME KARON from pdf.vue", this.times);
    this.generateAllDays();
    // console.log("Generated Days: from pdf.view", this.allDays);
    // console.log("PDF RECEIVED from attendance:", this.dtrData);

    if (this.dtrvalues) {
      console.log("watdapak", this.dtrvalues.start_date);
    }

    //  if (this.dtrvalues){
    //    console.log("bombaaaa in PDF", this.dtrvalues)
    // };
    // if (this.dtrvalues && this.dtrvalues.lenght){
    //   this.dtrvalues.foreach((item, index) =>{
    //     console.log("MAO NI ANG INDEX ", index)
    //     console.log("Item: ", item)
    //   })
    // }
    await this.generateQRCode();
  },
  watch: {
    name() {
      this.fetchAttendance();
    },
  },
};
</script>

<style scoped>
.dtrx-signature-wrapper {
    position: relative;
}

.dtrx-esign {
    position: absolute;
    left: 50%;
    top: -45px;
    transform: translateX(-50%);

    display: flex;
    align-items: center;

    z-index: 10;
    pointer-events: none;
}

.dtrx-signature-img {
    width: 160px;
    height: 40px;
    object-fit: contain;
}
.dtrx-signature-img2 {
    position: absolute;
  width: 45px;
  height: 25px;
  object-fit: contain;

  left: 50%;
  top: 50%;

  transform: translate(-50%, -50%);

  z-index: 10;
  pointer-events: none;
}
.dtrx-signature-time {
    display: flex;
    flex-direction: column;
    font-size: 10px;
    line-height: 12px;
    color: #333;
    white-space: nowrap;
    position: absolute;
    margin-left: 150px;
}

.dtrx-wrapper {
  padding: 20px;
  font-family: Arial, sans-serif;
  background-color: #ffffff;
  color: #000000;
}

.dtrx-wrapper * {
  box-sizing: border-box;
}

/* Container to hold the columns */
.dtrx-container {
  flex-wrap: wrap;
  gap: 20px; /* Space between columns */
  justify-content: space-between;
  z-index: 9999999;
  display: flex;
}

/* Each form will take up 48% of the container width, so two can fit in a row */
.dtrx-form {
  width: 48%; /* Adjusted for two columns */
  page-break-after: always; /* Keep each form in its own block for printing */
}

/* TOP LINE */
.dtrx-topline {
  display: flex;
  justify-content: space-between;
  font-weight: bold;
  font-size: 14px;
  margin-bottom: 10px;
}

/* HEADER */
.dtrx-header {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
}

.dtrx-logo img {
  width: 60px;
  height: 60px;
}

.dtrx-header-text {
  margin-left: 10px;
}

.dtrx-agency {
  font-weight: bold;
  font-size: 15px;
  text-align: center;
}

.dtrx-title {
  font-size: 14px;
  text-transform: uppercase;
  text-align: center;
}

/* NAME */
.dtrx-name-line {
  margin-bottom: 10px;
  border-bottom: 1px solid black;
  padding-bottom: 3px;
}

.dtrx-employee-name {
  font-weight: bold;
  font-size: 15px;
  text-align: center;
  display: block;
  margin: 0 auto;
}

/* MONTH */
.dtrx-month-line {
  display: flex;
  gap: 5px;
  margin-bottom: 15px;
}

.dtrx-month {
  font-weight: bold;
  text-align: center;
  display: block;
  margin: 0 auto;
  flex: 1; /* makes line stretch */
  border-bottom: 1px solid black;
  text-align: center;
  font-weight: bold;
}

/* HOURS */
.dtrx-hours-block {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
  font-size: 10px;
}

.dtrx-hours-right {
  display: flex; /* <-- needed */
  flex-direction: column;
  text-align: right;
}
.dtrx-hours-row {
  flex: 0; /* prevent stretching */
  justify-content: space-between;
}

.dtrx-hours-box {
  min-width: 40px;
  text-align: center;
  flex: 0 0 40px; /* makes line stretch */
  border-bottom: 1px solid black;
}

/* TABLE */
.dtrx-table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 20px;
  font-size: 10px;
}

.dtrx-table th,
.dtrx-table td {
  border: 1px solid #000;
  padding: 4px 6px;
  text-align: center;
}

.dtrx-table-head {
  background: linear-gradient(180deg, #ffffff, #ffffff);
}

.dtrx-col-day {
  width: 50px;
}

.dtrx-subhead {
  font-weight: normal;
  font-size: 11px;
}

/* CERTIFICATION */
.dtrx-certification {
  margin-top: 0px;
  font-size: 12px;
  line-height: 1.4;
}

.dtrx-line {
  border-bottom: 1px solid #000;
  margin: 0px 0;
}

.dtrx-label {
  font-weight: bold;
  margin-bottom: 10px;
  text-align: center;
}

.dtrx-verified-block {
  margin-top: 0px;
  text-align: center;
}

.dtrx-verify-equals {
  font-family: monospace;
  font-size: 10px;
  margin-bottom: 2px;
}

.dtrx-verify-text {
  font-size: 10px;
}

.time-cell {
  font-size: 10px;
  position: relative;
}
.hiding-class {
  display: none;
}

@media print {
  .dtrx-container {
    display: flex;
  }
  .hiding-class {
    display: flex;
  }
}

.day-cell {
  padding: 4px;
  vertical-align: middle;
  font-size: 10px;
}

.day-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}
</style>
