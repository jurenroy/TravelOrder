<template>
  <div class="certificate-modal">
    <!-- <div class="certificate-header notprintable">
      <div>
        <h2>Certificate of Appearance {{ coa }}</h2>

        <p>Document Preview</p>
      </div>

      <div class="certificate-actions">
        <button class="certificate-action print" @click="print">Print</button>

        <button class="certificate-action close" @click="close">✕</button>
      </div>
    </div> -->

    <div class="certificate-viewer">
      <img :src="certificateUrl" alt="Certificate Preview" />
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
import QRCode from "qrcode";
import mgbx from "../../assets/mgbx.png";
import { API_BASE_URL } from "@/config";

export default {
  props: {
    coa: {
      type: String,
      required: true,
    },
  },
  data() {
    return {
      qrCodeUrl: "",
      imageSrc: mgbx,
    };
  },
  async mounted() {
    await this.generateQRCode();
    console.log(this.coa)
  },

  computed: {
    certificateUrl() {
      return `${API_BASE_URL}/storage/${this.coa}`;
    },
  },

  methods: {
    async generateQRCode() {
      const textToEncode = `MGBX CERTIFICATE OF APPEARANCE
COA NO. ${this.coa}`;

      try {
        this.qrCodeUrl = await QRCode.toDataURL(textToEncode);
      } catch (err) {
        console.error("QR Code generation failed:", err);
      }
    },
    close() {
      this.$emit("close");
    },

    print() {
      window.print();
    },
  },
};
</script>

<style scoped>
.certificate-modal {
  position: fixed;

  inset: 0;

  background: rgba(15, 23, 42, 0.75);

  backdrop-filter: blur(12px);

  display: flex;

  flex-direction: column;

  z-index: 9999;
  display: none;
}

/* HEADER */

.certificate-header {
  height: 80px;

  padding: 0 30px;

  display: flex;

  justify-content: space-between;

  align-items: center;

  color: white;
}

.certificate-header h2 {
  margin: 0;

  font-size: 24px;
}

.certificate-header p {
  margin: 5px 0 0;

  color: #cbd5e1;

  font-size: 14px;
}

.certificate-close {
  width: 42px;

  height: 42px;

  border: none;

  border-radius: 12px;

  background: white;

  color: #0f172a;

  font-size: 18px;

  cursor: pointer;
}

/* IMAGE AREA */

.certificate-viewer {
  flex: 1;

  display: flex;

  justify-content: center;

  align-items: center;

  padding: 30px;
}

.certificate-viewer img {
  max-width: 90vw;

  max-height: 85vh;

  object-fit: contain;

  border-radius: 18px;

  padding: 15px;

  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.35);
}
.certificate-viewer .damn {
  filter: brightness(0) saturate(100%);
}

/* MOBILE */

@media (max-width: 768px) {
  .certificate-header {
    height: 70px;

    padding: 0 15px;
  }

  .certificate-header h2 {
    font-size: 18px;
  }

  .certificate-viewer {
    padding: 10px;
  }

  .certificate-viewer img {
    max-width: 95vw;

    max-height: 85vh;

    padding: 8px;

    border-radius: 12px;
  }
}

@media print {
  /* Hide buttons/header/etc */
  .notprintable {
    display: none !important;
  }

  /* Remove browser margins/background */
  @page {
    margin: 0;
  }

  body {
    margin: 0;
    background: white;
  }

  .certificate-modal {
    position: static;

    background: white;

    display: block;
  }

  .certificate-viewer {
    width: 100vw;

    height: 100vh;

    padding: 0;

    display: flex;

    justify-content: center;

    align-items: center;
  }

  .certificate-viewer img {
    width: 100%;

    height: 100%;

    max-width: none;

    max-height: none;

    object-fit: contain;

    padding: 0;

    border-radius: 0;

    box-shadow: none;
  }
}
</style>
