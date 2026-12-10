<template>
  <div>
    <button @click="generateQRCode">Generate QR Code</button>

    <!-- QR Code -->
    <img
      v-if="qrCodeUrl"
      :src="qrCodeUrl"
      alt="QR Code"
      class="bigz"
      @contextmenu.prevent
    />

    <!-- Logo -->
    <img
      v-if="imageSrc"
      :src="imageSrc"
      alt="Company Logo"
      class="centz"
      @contextmenu.prevent
    />
  </div>
</template>

<script>
import QRCode from "qrcode";
import mgbx from "../../assets/mgbx.png";

export default {
  data() {
    return {
      qrCodeUrl: "",
      imageSrc: mgbx,

      to_num: 123,
      yearToday: 2026,
      name: "John Doe",
      departure: "2026-07-20",
      arrival: "2026-07-22",
      destination: "Manila",
      purpose: "Official Business",
    };
  },

  methods: {
    async generateQRCode() {
      const textToEncode = `MGBX TRAVEL ORDER
  TRAVEL ORDER NO. ${this.to_num}-${this.yearToday}
  ${this.name}
  Date of Travel: ${this.departure} - ${this.arrival}
  Destination: ${this.destination}
  Purpose: ${this.purpose}`;

      try {
        this.qrCodeUrl = await QRCode.toDataURL(textToEncode);
      } catch (err) {
        console.error(err);
      }
    },
  },

  mounted() {
    this.generateQRCode();
  },
};
</script>

<style scoped>
.bigz {
  width: 250px;
  height: 250px;
}

.centz {
  width: 60px;
  height: 60px;

  /* Example: position logo over the QR code */
  position: absolute;
  left: 95px;
  top: 95px;
}
</style>
