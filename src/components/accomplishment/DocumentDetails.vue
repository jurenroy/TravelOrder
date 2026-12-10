<template>
  <div class="document-details notprintable">
    <!-- HEADER -->
    <!-- <div class="document-header">
      <h3>
        {{ document ? document.name : "Select Document" }}
      </h3>
    </div> -->
    <div v-if="document">
      <!-- =========================
             RSO SPECIAL ORDER
        ========================== -->

      <div v-if="document.type === 'specialOrder'" class="document-section">
        <h4>Special Order Details</h4>

        <div class="detail-row">
          <span> Subject: {{ document.subject }} </span>
        </div>

        <button
          v-if="document.rso_scan_copy"
          class="view-btn"
          @click="openImageModal(document.rso_scan_copy)"
        >
          View File
        </button>
      </div>

      <!-- =========================
             TRAVEL ORDER
        ========================== -->

      <div v-if="document.type === 'travelOrder'" class="document-section">
        <h4>Travel Order Details</h4>

        <div class="detail-row">Location: {{ document.destination }}</div>
        <div class="detail-row">Purpose: {{ document.purpose }}</div>
        <div class="detail-row">
          Duration: {{ formatTravelDate(document.departure, document.arrival) }}
        </div>

        <div class="buttons">
          <button class="view-btn" @click="openTravelOrder(document.id)">
            View PDF
          </button>

          <button
            v-if="document.hasclearance"
            class="view-btn"
            @click="openClearance(document.hasclearance)"
          >
            View Clearance PDF
          </button>

          <button
            v-if="document.coa"
            class="view-btn"
            @click="openViewCOAModal(document)"
          >
            View Certificate PDF
          </button>
          <button
            v-if="!document.coa"
            class="view-btn"
            @click="openUploadCOAModal(document.id)"
          >
            Upload Certificate PDF {{ selectedCOA }}
          </button>
          <button
            v-if="document.coa"
            class="view-btn"
            @click="openRemoveCOAModal(document.id)"
          >
            Remove Certificate PDF {{ selectedCOA }}
          </button>
        </div>
      </div>

      <div v-if="document.type === 'leaveForm'" class="document-section">
        <div class="detail-row">
          <span>
            Details: {{ document.detail }}{{ document.description }}
          </span>
        </div>
        <div class="detail-row">
          <span> Duration: {{ document.dates }} ({{ document.days }}) </span>
        </div>

        <button class="view-btn" @click="openLeave(document.id)">
          View Leave PDF
        </button>
      </div>

      <div v-if="document.type === 'dtr'" class="document-section">
        <button class="view-btn" @click="openDTR(document)">
          View DTR PDF
        </button>
      </div>
      <div v-if="document.type === 'passslip'" class="document-section">
        <button class="view-btn" @click="openReport(document)">
          View PDF
        </button>
      </div>
      <div v-if="document.type === 'report'" class="document-section">
        <button class="view-btn" @click="openPassSlip(document)">
          View PDF
        </button>
      </div>
      <div v-if="document.type === 'attachment'" class="document-section">
        <!-- <button class="view-btn" @click="downloadFile(document)">
          Download File 
        </button> -->
        <button class="view-btn"
            type="button"
            @click="viewFile(document)">
            View
        </button>
      </div>     
    </div>
  </div>

  <!-- IMAGE MODAL -->

  <ImageViewer
    v-if="isImageModalOpen"
    :images="document.rso_scan_copy"
    folder="RSO"
    @close="closeImageModal"
  />

  <div
    v-if="selectedTravelOrderId && selectedPDFtype === 'to'"
    class="prent full-screen"
  >
    <pdf :travel_order_id="selectedTravelOrderId" />
  </div>

  <!-- TRAVEL CLEARANCE PDF -->

  <div
    v-if="selectedTravelOrderId && selectedPDFtype === 'tc'"
    class="prent full-screen"
  >
    <travelclearancepdf :clearance_id="selectedTravelOrderId" />
  </div>

  <ViewFile v-if="showViewCOA || (showFileModal && isImage)" :coa="selectedCOA?.coa || selectedURL" @close="closeCOAModals" />
  <UploadFile
    v-if="showUploadCOA"
    :travel-order-id="selectedCOA"
    @close="closeCOAModals"
    @uploaded="handleUploaded"
  />
  <RemoveFile
    v-if="showRemoveCOA"
    :travel-order-id="selectedCOA"
    @close="closeCOAModals"
    @uploaded="handleUploaded"
  />

  <div v-if="selectedLeaveId" class="prent full-screen">
    <leavepdf :leaveform_id="selectedLeaveId" :isChief="ChiefPDF" />
  </div>

  <dtrpdf
    v-if="selectedPDFtype == 'dtr'"
    :key="pdfKey"
    :dtrvalues="selectedDTR"
    :name="selectedDTR.fullname"
  />
  <report
    v-if="selectedPDFtype == 'report'"
    :report-id="selectedReportId"
  />
<div
    v-if="showFileModal && !isImage"
    class="other-attachment-classname__modal-overlay"
    @click.self="showFileModal = false"
>
    <div class="other-attachment-classname__file-modal">

        <div class="other-attachment-classname__modal-header notprintable">
            <h5>Attachment Preview</h5>

            <button
                type="button"
                @click="showFileModal = false"
            >
                ×
            </button>
        </div>

        <div class="other-attachment-classname__file-preview">

            <iframe
                v-if="selectedFile"
                :src="selectedFile"
                width="100%"
                height="700"
                frameborder="0"
            ></iframe>

        </div>
    </div>
</div>
<passslippdf v-if="selectedPDFtype == 'passslip'" :names="names.flat()" :selectedPDF="selectedPassslipId" />
  
</template>

<script>
import { API_BASE_URL } from "@/config.js";
import pdf from "@/views/travelorderV2/PDF.vue";
import travelclearancepdf from "@/views/travelorderV2/TravelClearancePDF.vue";
import leavepdf from "@/views/leaveform/PDF.vue";
import ImageViewer from "./ImageViewerModal.vue";
import ViewFile from "@/views/travelorderV2/sample.vue";
import UploadFile from "@/views/travelorderV2/UploadFile.vue";
import RemoveFile from "@/views/travelorderV2/RemoveFile.vue";
import dtrpdf from "@/views/attendance/pdf.vue";
import report from "@/views/accomplishmentreport/pdf.vue";
import passslippdf from "@/views/passslip/PDF.vue";

export default {
  name: "DocumentDetails",

  props: {
    document: {
      type: Object,
      default: null,
    },
  },
  components: {
    pdf,
    travelclearancepdf,
    leavepdf,
    ImageViewer,
    ViewFile,
    UploadFile,
    RemoveFile,
    dtrpdf,
    report,
    passslippdf
  },

  data() {
    return {
      selectedReportId: null,
      selectedTravelOrderId: null,
      selectedLeaveId: null,
      selectedPDFtype: null,
      selectedPassslipId: null,
      isImageModalOpen: false,

      rsoImages: [],

      currentImageIndex: 0,

      currentImageUrl: "",

      imgurl: "",
      showViewCOA: false,
      showUploadCOA: false,
      showRemoveCOA: false,
      selectedCOA: null,
      pdfKey: 0,
      selectedDTR: [],
      showFileModal: false,
        selectedFile: null,
        selectedURL: null,
        isImage: false,
      pasa: {
        startDate: "",
        endDate: "",
        name: "",
      },
    };
  },
  mounted() {
    window.addEventListener("afterprint", this.closePrint);
  },

  beforeUnmount() {
    window.removeEventListener("afterprint", this.closePrint);
  },
  computed: {
    ChiefPDF() {
      const chiefNames = [
        "Liberty B. DAITIA",
        "RODANTE B. FELINA",
        "Janice B. FUROG",
        "Anshawer D. BARA-ACAL",
        "Joy Christine V. ASIS",
      ];

      return chiefNames.includes(this.document?.employee_name);
    },
  },
  methods: {
    viewFile(file) {
        this.selectedFile = `${API_BASE_URL}/storage/${file.file}`
        const extension = file.file
        .split('.')
        .pop()
        .toLowerCase()

    this.isImage = [
        'jpg',
        'jpeg',
        'png',
        'gif',
        'webp'
    ].includes(extension)
      this.selectedURL = file.file
        this.showFileModal = true
        if (this.isImage){
          setTimeout(() => {
        window.print();
      }, 1000);
        }
    },
    downloadFile(file) {
    const url = `${API_BASE_URL}/storage/${file.file}`

    const link = window.document.createElement('a')

    link.href = url
    link.download = file.file.split('/').pop()
    link.target = '_blank'

    window.document.body.appendChild(link)
    link.click()
    window.document.body.removeChild(link)
},
    /*
  ===========================
  TRAVEL ORDER
  ===========================
  */
    openLeave(id) {
      this.selectedLeaveId = id;
      console.log(this.selectedLeaveId);
      setTimeout(() => {
        window.print();
      }, 1000);
    },
    openTravelOrder(id) {
      this.selectedTravelOrderId = id;
      this.selectedPDFtype = "to";

      setTimeout(() => {
        window.print();
      }, 1000);
    },

    openClearance(id) {
      this.selectedTravelOrderId = id;
      this.selectedPDFtype = "tc";

      setTimeout(() => {
        window.print();
      }, 1000);
    },
    openUploadCOAModal(item) {
      this.selectedCOA = item;

      this.showUploadCOA = true;
    },
    openRemoveCOAModal(item) {
      this.selectedCOA = item;

      this.showRemoveCOA = true;
    },
    handleUploaded(response) {
      this.$emit("uploaded");

      this.closeCOAModals();
    },
    openViewCOAModal(item) {
      this.selectedCOA = item;

      this.showViewCOA = true;
      setTimeout(() => {
        window.print();
      }, 1000); // 500 milliseconds = 0.5 seconds
    },

    closeCOAModals() {
      this.showViewCOA = false;
      this.showUploadCOA = false;
      this.showRemoveCOA = false;
      this.selectedCOA = null;
    },
    closePrint() {
      this.selectedTravelOrderId = null;
      this.selectedPDFtype = null;
      this.selectedLeaveId = null;
      this.selectedPassslipId = null;
      this.closeCOAModals();
    },
    printPage() {
      window.print();
    },
    openDTR(item) {
      this.pdfKey++;
      this.selectedPDFtype = "dtr";
      this.selectedDTR = item;
      this.pasa.startDate = this.selectedDTR ? this.selectedDTR.start_date : "";
      this.pasa.endDate = this.selectedDTR ? this.selectedDTR.end_date : "";
      this.pasa.name = this.selectedDTR ? this.selectedDTR.name_id : "";

      setTimeout(() => {
        this.printPage();
      }, 1000); // 500 milliseconds = 0.5 seconds
    },
    openReport(item) {
      this.selectedPDFtype = "report";
      this.selectedReportId = item.id
      setTimeout(() => {
        this.printPage();
      }, 1000); // 500 milliseconds = 0.5 seconds
    },
    openPassSlip(item) {
      this.selectedPDFtype = "passslip";
      this.selectedPassslipId = item
      setTimeout(() => {
        this.printPage();
      }, 1000); // 500 milliseconds = 0.5 seconds
    },
    viewTravelOrder() {
      this.$emit("action", {
        action: "view_to",

        document: this.document,
      });
    },

    viewClearance() {
      if (!this.document.hasclearance) {
        return;
      }

      this.$emit("action", {
        action: "view_clearance",

        document: this.document,
      });
    },

    /*
  ===========================
  RSO IMAGE VIEWER
  ===========================
  */

    openImageModal(rso) {
      this.isImageModalOpen = true;
      console.log("damn");
    },

    nextImage() {
      if (this.currentImageIndex < this.rsoImages.length - 1) {
        this.currentImageIndex++;

        this.updateModalImage();
      }
    },

    prevImage() {
      if (this.currentImageIndex > 0) {
        this.currentImageIndex--;

        this.updateModalImage();
      }
    },
    formatTravelDate(departure, arrival) {
      const depart = this.formatDateToWords(departure);
      const arrive = this.formatDateToWords(arrival);

      return depart === arrive ? depart : `${depart} - ${arrive}`;
    },
    formatDateToWords(dateString) {
      if (!dateString) return "";

      return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    },

    updateModalImage() {
      this.currentImageUrl = this.rsoImages[this.currentImageIndex];

      this.imgurl = `${API_BASE_URL}/storage/RSO/${this.currentImageUrl}`;
    },

    closeImageModal() {
      this.isImageModalOpen = false;
      console.log("hoy");
      this.currentImageUrl = "";

      this.imgurl = "";
    },

    async downloadImage(file) {
      const response = await fetch(`${API_BASE_URL}/storage/RSO/${file}`);

      const blob = await response.blob();

      const link = document.createElement("a");

      link.href = URL.createObjectURL(blob);

      link.download = file;

      link.click();

      URL.revokeObjectURL(link.href);
    },
  },
};
</script>

<style scoped>
.document-details {
  width: 100%;

  height: 100%;

  overflow: hidden;
}

.document-header {
  padding: 15px;

  border-bottom: 1px solid #ddd;
}

.document-section {
  padding: 20px;
}

.detail-row {
  margin-bottom: 15px;

  display: flex;

  gap: 10px;
}

.buttons {
  display: flex;

  gap: 10px;
}

.view-btn {
  background: #0d6efd;

  color: white;

  border: none;

  padding: 10px 20px;

  border-radius: 5px;

  cursor: pointer;
}

.view-btn.clearance {
  background: #198754;
}

.image-modal {
  position: fixed;

  inset: 0;

  background: rgba(0, 0, 0, 0.7);

  display: flex;

  align-items: center;

  justify-content: center;

  z-index: 999999;
}

.image-modal-content {
  background: white;

  padding: 20px;

  max-width: 90vw;

  max-height: 70vh;
}

.modal-image {
  max-width: 80vw;

  max-height: 70vh;
}

.image-buttons {
  display: flex;

  gap: 10px;

  margin-top: 15px;
}

.image-buttons button {
  padding: 8px 15px;

  cursor: pointer;
}

.other-attachment-classname__modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.6);

    display: flex;
    align-items: center;
    justify-content: center;

    z-index: 9999;
}

.other-attachment-classname__file-modal {
    width: 90%;
    max-width: 1100px;
    height: 90vh;

    background: white;
    border-radius: 10px;
    overflow: hidden;
    justify-content: center;
    align-items: center;
}

.other-attachment-classname__modal-header {
    height: 60px;
    padding: 0 20px;

    display: flex;
    align-items: center;
    justify-content: space-between;

    border-bottom: 1px solid #ddd;
}

.other-attachment-classname__file-preview {
    width: 100%;
    height: calc(90vh - 60px);

    display: flex;
    justify-content: center;
    align-items: center;

    overflow: auto;
}

.other-attachment-classname__file-preview iframe {
    width: 100%;
    height: 100%;
    border: none;
}

@media print {
  @page {
    margin: 0;
  }

  body {
    margin: 0;
  }

  .notprintable {
    display: none !important;
  }

  .image-modal {
    position: static !important;

    width: 100%;

    height: auto;

    background: white;

    display: block;
  }

  .image-modal-content {
    width: 100%;

    height: auto;

    padding: 0;

    margin: 0;

    background: white;

    border-radius: 0;

    display: flex;

    justify-content: center;

    align-items: center;
  }

  .modal-image {
    /* keep original ratio */

    width: auto;

    height: auto;

    /* fit any printer size */

    max-width: 100%;

    max-height: 70vh;

    object-fit: contain;

    display: block;

    margin: auto;
  }
  
}
</style>
