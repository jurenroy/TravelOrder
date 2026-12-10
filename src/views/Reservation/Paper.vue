<template>
  <div class="paper-stack">
    <section class="sheet" v-for="(copy, idx) in copies" :key="idx">
      <!-- Letterhead -->
      <header class="lh">
        <img class="logo" :src="logoMgb" alt="MGB seal" />
        <div class="agency">
          <div>Republic of the Philippines</div>
          <div>Department of Environment and Natural Resources</div>
          <div class="b">MINES AND GEOSCIENCES BUREAU</div>
          <div class="b">Regional Office No. X</div>
          <div>
            DENR- X Compound, Puntod, Cagayan de Oro <small>City</small>
          </div>
        </div>
        <img class="logo" :src="logoBagong" alt="Bagong Pilipinas" />
      </header>

      <!-- <div class="tick"></div> -->
      <h1>CONFERENCE ROOM RESERVATION REQUEST</h1>
      <p class="guide">
        Please refer to the Conference Room Reservation Guidelines before
        completing this form.
      </p>

      <!-- Requester -->
      <div class="row">
        <span class="lbl">Name of Requester</span>
        <span class="line f1">{{ r.requester_name }}</span>
        <span class="lbl gap-l">Date</span>
        <span class="line w170">{{ filedDate }}</span>
      </div>
      <div class="row">
        <span class="lbl">Division/Section</span>
        <span class="line w300">{{ r.division_name }}</span>
      </div>

      <!-- Booking date + time -->
      <div class="row top-gap">
        <span class="lbl b">BOOKING DATE:</span>
        <span class="line f1" :class="{ small: bookingDates.length > 30 }">{{
          bookingDates
        }}</span>
        <span class="lbl b gap-l">TIME:</span>
        <span class="lbl gap-s">From</span>
        <span class="line w100">{{ timeFrom }}</span>
        <span class="lbl gap-s">To</span>
        <span class="line w100">{{ timeTo }}</span>
      </div>
      <div class="sched" v-if="!uniformTime">
        <span class="lbl b">Schedule:</span>
        <span class="chip" v-for="s in schedule" :key="s.date"
          >{{ shortDate(s.date) }} · {{ time(s.from) }}–{{ time(s.to) }}</span
        >
      </div>

      <!-- Purpose -->
      <div class="head">PURPOSE FOR CONFERENCE ROOM BOOKING:</div>
      <div class="grid3 purpose">
        <div>
          <div class="cbrow">
            <CheckBox :checked="purpose === 'Training/Seminar'" /><span
              >Training/Seminar</span
            >
          </div>
          <div class="row sub">
            <span class="lbl">Title:</span
            ><span class="line f1">{{
              purpose === "Training/Seminar" ? r.purpose_title : ""
            }}</span>
          </div>
        </div>
        <div>
          <div class="cbrow">
            <CheckBox :checked="purpose === 'Meeting'" /><span>Meeting</span>
          </div>
          <div class="row sub">
            <span class="lbl">Title:</span
            ><span class="line f1">{{
              purpose === "Meeting" ? r.purpose_title : ""
            }}</span>
          </div>
        </div>
        <div>
          <div class="cbrow">
            <CheckBox :checked="purpose === 'Others'" /><span>Others:</span>
            <span class="line f1">{{
              purpose === "Others" ? r.purpose_title : ""
            }}</span>
          </div>
        </div>
      </div>

      <!-- AVR -->
      <div class="head">AVR EQUIPMENT NEEDED</div>
      <div class="grid3">
        <div class="cbrow">
          <CheckBox :checked="has('LCD Projector')" /><span>LCD Projector</span>
        </div>
        <div class="cbrow">
          <CheckBox :checked="has('Sound System')" /><span>Sound System</span>
        </div>
        <div class="cbrow">
          <CheckBox :checked="has('Extension Wires')" /><span
            >Extension Wires</span
          >
        </div>
      </div>
      <div class="row sub-pad" v-if="r.other_needs">
        <span class="lbl">Others:</span
        ><span class="line f1">{{ r.other_needs }}</span>
      </div>

      <!-- Food -->
      <div class="head">FOOD SERVED</div>
      <div class="grid3">
        <div class="cbrow">
          <CheckBox :checked="has('Light refreshment snacks')" /><span
            >Light refreshment snacks</span
          >
        </div>
        <div class="cbrow">
          <CheckBox :checked="has('Lunch')" /><span>Lunch</span>
        </div>
        <div class="cbrow">
          <CheckBox :checked="!!r.setup_requirement" /><span
            >Set-up Requirement:</span
          >
          <span class="line f1">{{ r.setup_requirement }}</span>
        </div>
      </div>
      <div class="grid3 pax">
        <span></span><span></span>
        <div class="row">
          <span class="lbl">No. of Participants:</span>
          <span class="line f1">{{ r.participants }}</span>
        </div>
      </div>

      <!-- Signature -->
      <div class="row sig">
        <span class="lbl">Requester's Signature</span>
        <span class="line w260 sigline">
          <img
            v-if="r.signature"
            class="sigimg"
            :src="r.signature"
            alt="signature"
          />
        </span>
      </div>

      <!-- Approval -->
      <div class="approval-section">
        <div class="lbl approved">Approved by:</div>
      
        <div class="approval-block">
          <div class="approval-signature">
            <img
              v-if="r.approver_details?.signature"
              :src="sigurl(r.approver_details.signature)"
              alt="Approver Signature"
            />
          </div>
      
          <div class="approval-name">
            <b>
              {{ r.approver_details?.full_name ?? 'Not yet approved' }}
            </b>
          </div>
      
          <div class="approval-position">
            {{ r.approver_details?.position ?? '' }}
          </div>
        </div>
      </div>

      <div class="bottom">
        <div class="ck">
          <div class="cbrow">
            <CheckBox /><span>Authorized Booking In charge</span>
          </div>
          <div class="cbrow"><CheckBox /><span>IT Specialist</span></div>
          <div class="cbrow"><CheckBox /><span>Janitors</span></div>
        </div>
        <div class="code">MGB-X-FAD-FO-036</div>
        <img class="badges" :src="logoIso" alt="ISO 9001 / UKAS" />
      </div>

      <div class="copy-label">
        {{ copy
        }}<span v-if="r.reference_no"> · Ref. {{ r.reference_no }}</span>
      </div>
    </section>
  </div>
</template>

<script>
import CheckBox from "./CheckBox.vue";
import logoMgb from "@/assets/logo.png";
import logoBagong from "@/assets/bago.png";
import logoIso from "@/assets/ISO_logo.png";
import { niceDate, formatTime, summarizeDates } from "@/utils/date";
import { API_BASE_URL } from "@/config.js";

export default {
  name: "ReservationPaper",
  components: { CheckBox },
  props: {
    // The reservation object exactly as returned by the API
    reservation: { type: Object, required: true },
    // One sheet is drawn per entry, e.g. ["Requester's Copy", "Office Copy"]
    copies: { type: Array, default: () => ["Requester's Copy"] },
  },
  data() {
    return { logoMgb, logoBagong, logoIso };
  },
  computed: {
    r() {
      return this.reservation || {};
    },
    schedule() {
      return this.r.schedule || [];
    },
    purpose() {
      return this.r.purpose || "";
    },
    filedDate() {
      return this.r.date_of_filing ? niceDate(this.r.date_of_filing) : "";
    },
    bookingDates() {
      return summarizeDates(this.schedule.map((s) => s.date));
    },

    // true when every booked day uses the same From/To
    uniformTime() {
      if (this.schedule.length <= 1) return true;
      const f = this.schedule[0];
      return this.schedule.every((s) => s.from === f.from && s.to === f.to);
    },
    timeFrom() {
      if (!this.schedule.length) return "";
      return this.uniformTime ? formatTime(this.schedule[0].from) : "see below";
    },
    timeTo() {
      if (!this.schedule.length) return "";
      return this.uniformTime ? formatTime(this.schedule[0].to) : "see below";
    },
  },
  methods: {
    sigurl(signature) {
        if (!signature) return null;

        return `${API_BASE_URL}/storage/${signature}`;
    },
    has(item) {
      return (this.r.extras || []).includes(item);
    },
    time: formatTime,
    shortDate(iso) {
      return new Date(iso + "T00:00:00").toLocaleDateString([], {
        month: "short",
        day: "numeric",
      });
    },
  },
};
</script>

<style scoped>
.paper-stack {
  width: 794px; /* A4 width at 96 dpi, so the PDF scales 1:1 */
  background: #fff;
  color: #111;
  font-family: Calibri, Carlito, "Segoe UI", Arial, sans-serif;
  font-size: 12.5px;
  line-height: 1.3;
}
.sheet {
  padding: 26px 46px 14px;
  background: #fff;
}
.sheet + .sheet {
  border-top: 1.5px dashed #9a9a9a;
}

/* letterhead */
.lh {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 22px;
}
.logo {
  height: 76px;
  width: auto;
  display: block;
}
.agency {
  color: #1b1b1b;
  font-size: 11.5px;
  line-height: 1.4;
}
.agency .b {
  font-weight: 700;
}
.agency small {
  font-size: 9px;
}
.tick {
  width: 1px;
  height: 14px;
  background: #111;
  margin: 8px auto 4px;
}
h1 {
  font-family: inherit;
  font-size: 15px;
  font-weight: 700;
  text-align: center;
  color: #111;
  margin: 0 0 12px;
  letter-spacing: 0.1px;
}
.guide {
  margin: 0 0 12px;
  font-size: 11.5px;
}

/* rows and underlined fields */
.row {
  display: flex;
  align-items: flex-end;
  margin: 5px 0;
}
.lbl {
  white-space: nowrap;
}
.lbl.b,
.head {
  font-weight: 700;
}
.line {
  display: block;
  border-bottom: 1px solid #111;
  padding: 0 5px 1px;
  min-height: 18px;
  color: #0d1b3d;
  font-weight: 600;
  overflow-wrap: anywhere;
}
.line.small {
  font-size: 10.5px;
}
.f1 {
  flex: 1;
  min-width: 0;
  margin-left: 8px;
}
.w100 {
  width: 100px;
  margin-left: 6px;
}
.w170 {
  width: 170px;
  margin-left: 8px;
}
.w260 {
  width: 260px;
  margin-left: 8px;
}
.w300 {
  width: 300px;
  margin-left: 8px;
}
.gap-l {
  margin-left: 26px;
}
.gap-s {
  margin-left: 8px;
}
.top-gap {
  margin-top: 12px;
}

.sched {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 6px;
  margin: 2px 0 0 10px;
  font-size: 10.5px;
  align-items: center;
}
.chip {
  border: 1px solid #bbb;
  border-radius: 10px;
  padding: 1px 8px;
  color: #0d1b3d;
  font-weight: 600;
}

/* sections */
.head {
  margin: 14px 0 5px;
}
.grid3 {
  display: grid;
  grid-template-columns: 1fr 1fr 1.3fr;
  gap: 0 26px;
  padding-left: 42px;
  align-items: start;
}
.cbrow {
  display: flex;
  align-items: center;
  gap: 7px;
}
.cbrow .line {
  margin-left: 4px;
}
.row.sub {
  margin: 4px 0 0;
}
.row.sub .lbl {
  margin-left: -2px;
}
.sub-pad {
  padding-left: 42px;
}
.pax {
  margin-top: 4px;
}
.pax .row {
  margin: 0;
}
.pax .lbl {
  margin-left: 27px;
}

/* signature */
.row.sig {
  margin-top: 16px;
}
.sigline {
  position: relative;
  min-height: 20px;
}
.sigimg {
  position: absolute;
  left: 10px;
  bottom: 1px;
  height: 44px;
  width: auto;
  max-width: 240px;
}

/* approval */
/* approval */
.approval-section {
  margin-top: 12px;
}

.approved {
  font-weight: 400;
  margin-bottom: 2px;
}

.approval-block {
  width: 300px;
  margin-left: 70px;
  text-align: center;
  position: relative;
}

.approval-signature {
  height: 55px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  position: relative;
  margin-top: -30px;
}

.approval-signature img {
  max-width: 190px;
  max-height: 65px;
  width: auto;
  height: auto;
  object-fit: contain;
  position: absolute;
  bottom: 0;
  margin-bottom: -20px;
}

.approval-name {
  border-bottom: 1px solid #111;
  padding: 2px 5px;
  line-height: 1.3;
}

.approval-name b {
  display: block;
  font-size: 12px;
  text-transform: uppercase;
}

.approval-position {
  font-size: 11px;
  margin-top: 2px;
}

.bottom {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-top: 14px;
  padding-left: 42px;
}
.ck .cbrow {
  margin: 2px 0;
}
.code {
  margin-left: auto;
  margin-right: 18px;
  font-size: 10px;
  font-weight: 700;
  padding-bottom: 14px;
}
.badges {
  height: 62px;
  width: auto;
  display: block;
}

.copy-label {
  margin-top: 4px;
  font-family: "Courier New", monospace;
  font-size: 12px;
}
.copy-label span {
  color: #666;
}
/* printing */
.paper-stack {
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
@media print {
  .sheet {
    break-inside: avoid;
  }
  .sheet + .sheet {
    break-before: page;
    page-break-before: always;
    border-top: 0;
  }
}
</style>
