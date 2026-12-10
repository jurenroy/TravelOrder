<template>
  <div class="overlay pdf-modal-root" @click.self="$emit('close')">
    <div class="modal">
      <div class="bar">
        <div class="ttl">
          <b>{{ reservation.reference_no }}</b>
          <StatusBadge v-if="reservation.status" :status="reservation.status" />
        </div>

        <!-- <label class="opt">
          <input type="checkbox" v-model="includeOfficeCopy" /> Add Office Copy
        </label> -->

        <div class="btns">
          <button class="btn btn-sm btn-gold" @click="printPage">Print</button>
          <button
            class="btn btn-sm btn-ghost"
            aria-label="Close"
            @click="$emit('close')"
          >
            ✕
          </button>
        </div>
      </div>

      <div class="stage" ref="stage">
        <div
          class="fit"
          :style="{ width: 794 * scale + 'px', height: fitHeight + 'px' }"
        >
          <div class="scaler" :style="{ transform: 'scale(' + scale + ')' }">
            <ReservationPaper
              ref="paper"
              :reservation="reservation"
              :copies="copies"
            />
          </div>
        </div>
      </div>

      <p class="foot" v-if="!reservation.signature">
        The signature isn't included in this copy.
      </p>
    </div>
  </div>
</template>

<script>
import ReservationPaper from "./Paper.vue";
import StatusBadge from "./Status.vue";

const PAPER_WIDTH = 794;

export default {
  name: "ReservationPdfModal",
  components: { ReservationPaper, StatusBadge },
  props: {
    // The reservation as fetched from the API (add `signature` to include it)
    reservation: { type: Object, required: true },
  },
  data() {
    return {
      includeOfficeCopy: false,
      scale: 1,
      paperHeight: 0,
    };
  },
  computed: {
    copies() {
      return this.includeOfficeCopy
        ? ["Requester's Copy", "Office Copy"]
        : ["Requester's Copy"];
    },
    fitHeight() {
      return Math.round(this.paperHeight * this.scale);
    },
  },
  watch: {
    copies() {
      this.$nextTick(this.fit);
    },
  },
  mounted() {
    // Move the modal to <body> so the print stylesheet can hide the whole app
    // and print only this form (works for the Print button AND for Ctrl+P).
    document.body.appendChild(this.$el);

    this.fit();
    setTimeout(this.fit, 150); // re-measure once the images have laid out
    window.addEventListener("resize", this.fit);
    window.addEventListener("keydown", this.onKey);
  },
  beforeDestroy() {
    window.removeEventListener("resize", this.fit);
    window.removeEventListener("keydown", this.onKey);
    if (this.$el && this.$el.parentNode) {
      this.$el.parentNode.removeChild(this.$el);
    }
  },
  methods: {
    onKey(e) {
      if (e.key === "Escape") this.$emit("close");
    },
    // Shrink the preview on narrow screens; printing is always full size
    fit() {
      const stage = this.$refs.stage;
      const paper = this.$refs.paper;
      if (!stage || !paper) return;
      const available = stage.clientWidth - 24;
      this.scale = Math.min(1, available / PAPER_WIDTH);
      this.paperHeight = paper.$el.offsetHeight;
    },
    printPage() {
      // The browser uses the page title as the suggested file name
      // when someone chooses "Save as PDF" in the print dialog.
      const previousTitle = document.title;
      document.title = this.reservation.reference_no || previousTitle;
      window.print();
      document.title = previousTitle;
    },
  },
};
</script>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: 60;
  background: rgba(20, 26, 20, 0.6);
  backdrop-filter: blur(3px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: clamp(0px, 2vw, 20px);
  
}
.modal {
  width: 100%;
  max-width: 880px;
  height: 100%;
  max-height: 96vh;
  background: #fff;
  border-radius: clamp(0px, 2vw, 18px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 30px 60px -20px rgba(0, 0, 0, 0.5);
  display: none;
}
.bar {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  padding: 12px 16px;
  border-bottom: 1px solid var(--line);
}
.ttl {
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: "Lora", serif;
  color: var(--forest);
}
.opt {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  margin-left: 6px;
}
.opt input {
  width: auto;
  padding: 0;
}
.btns {
  display: flex;
  gap: 8px;
  margin-left: auto;
}
.stage {
  flex: 1;
  overflow: auto;
  background: #e9e7df;
  padding: 12px;
}
.fit {
  margin: 0 auto;
  box-shadow: 0 8px 28px -10px rgba(0, 0, 0, 0.35);
  background: #fff;
  overflow: hidden;
}
.scaler {
  transform-origin: top left;
  width: 794px;
}
.foot {
  margin: 0;
  padding: 8px 16px;
  font-size: 12.5px;
  color: var(--muted);
  border-top: 1px solid var(--line);
}
</style>

<style scoped>
/* Not scoped on purpose: it has to reach <body> and the rest of the app. */
@media print {
  @page {
    size: A4 portrait;
    margin: 0;
  }

  html,
  body {
    background: #fff !important;
    margin: 0 !important;
    padding: 0 !important;
    height: auto !important;
  }

  /* hide the whole app (and anything else) except this modal */
  body > *:not(.pdf-modal-root) {
    display: none !important;
  }

  /* flatten the modal so only the paper remains, at full size */
  .pdf-modal-root {
    position: static !important;
    display: block !important;
    padding: 0 !important;
    background: none !important;
    backdrop-filter: none !important;
  }
  .pdf-modal-root .modal {
    display: block !important;
    width: auto !important;
    max-width: none !important;
    height: auto !important;
    max-height: none !important;
    overflow: visible !important;
    border-radius: 0 !important;
    box-shadow: none !important;
  }
  .pdf-modal-root .bar,
  .pdf-modal-root .foot {
    display: none !important;
  }
  .pdf-modal-root .stage {
    overflow: visible !important;
    padding: 0 !important;
    background: none !important;
  }
  .pdf-modal-root .fit {
    width: 794px !important;
    height: auto !important;
    margin: 0 !important;
    overflow: visible !important;
    box-shadow: none !important;
  }
  .pdf-modal-root .scaler {
    transform: none !important;
  }
}
</style>
