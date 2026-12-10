<template>
  <div class="upload-file-overlay">
    <div class="upload-file-modal">
      <!-- HEADER -->
      <div class="upload-file-header notprintable">
        <div>
          <h2>Upload Certificate of Appearance {{ travelOrderId }}</h2>

          <p>
            Select your file make it portrait mode or rotate your pdf into
            portrait
          </p>
        </div>

        <button class="upload-file-close" @click="$emit('close')">✕</button>
      </div>

      <!-- DROPZONE -->
      <div
        class="upload-file-dropzone"
        :class="{ active: dragging }"
        @dragover.prevent="dragging = true"
        @dragleave.prevent="dragging = false"
        @drop.prevent="dropFile"
        @click="openPicker"
      >
        <input
          ref="fileInput"
          type="file"
          class="upload-file-input"
          accept="image/*,.pdf"
          @change="selectFile"
        />

        <!-- EMPTY -->

        <div v-if="!file" class="upload-file-empty notprintable">
          <div class="upload-file-icon">☁️</div>

          <h3>Drag & Drop your file</h3>

          <p>or click to browse</p>

          <span> JPG • PNG • PDF </span>
        </div>

        <!-- PREVIEW -->

        <div v-else class="upload-file-preview">
          <!-- IMAGE -->

          <img v-if="isImage" :src="preview" />

          <!-- PDF -->

          <div v-else class="upload-file-pdf-preview">
            <VuePdfEmbed v-if="pdfUrl" :source="pdfUrl" :scale="5" />
          </div>

          <div class="upload-file-name notprintable">
            <strong>
              {{ file.name }}
            </strong>

            <small>
              {{ formatSize(file.size) }}
            </small>
          </div>

          <button class="upload-file-remove" @click.stop="removeFile">
            Remove File
          </button>
        </div>
      </div>

      <!-- FOOTER -->

      <div class="upload-file-footer notprintable">
        <button class="btn-secondary" @click="$emit('close')">Cancel</button>

        <button class="btn-primary" :disabled="!file" @click="uploadFile">
          Upload File
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { API_BASE_URL } from "@/config";
import axios from "axios";
import VuePdfEmbed from "vue-pdf-embed";

export default {
  components: {
    VuePdfEmbed,
  },
  props: {
    travelOrderId: {
      type: [Number, String],
      required: true,
    },
  },
  emits: ["close", "uploaded"],
  data() {
    return {
      file: null,
      preview: "",
      pdfUrl: "",
      dragging: false,
    };
  },

  computed: {
    isImage() {
      return this.file && this.file.type.startsWith("image/");
    },
  },

  methods: {
    openPicker() {
      this.$refs.fileInput.click();
    },

    selectFile(event) {
      this.handleFile(event.target.files[0]);
    },

    dropFile(event) {
      this.dragging = false;

      this.handleFile(event.dataTransfer.files[0]);
    },

    handleFile(selectedFile) {
      if (!selectedFile) {
        return;
      }

      const allowed = [
        "application/pdf",
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif",
      ];

      if (!allowed.includes(selectedFile.type)) {
        alert("Only image and PDF allowed");
        return;
      }

      this.file = selectedFile;

      if (selectedFile.type.startsWith("image/")) {
        this.preview = URL.createObjectURL(selectedFile);
        this.pdfUrl = "";
      } else {
        this.preview = "";
        this.pdfUrl = URL.createObjectURL(selectedFile);
      }
    },

    async uploadFile() {
      let uploadFile = this.file;

      // Convert PDF preview to image before upload
      if (this.file.type === "application/pdf") {
        uploadFile = await this.convertPdfToImage();
      }

      const formData = new FormData();

      formData.append("coa", uploadFile);

      try {
        const response = await axios.post(
          `${API_BASE_URL}/certificate/${this.travelOrderId}`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );

        this.$emit("uploaded", response.data);
        this.$emit("close");
      } catch (error) {
        console.error(error);
      }
    },

    convertPdfToImage() {
      return new Promise((resolve) => {
        const canvas = document.querySelector(
          ".upload-file-pdf-preview canvas"
        );

        canvas.toBlob(
          (blob) => {
            const imageFile = new File([blob], "certificate.jpg", {
              type: "image/jpeg",
            });

            resolve(imageFile);
          },
          "image/jpeg",
          0.9
        );
      });
    },

    removeFile() {
      if (this.preview) {
        URL.revokeObjectURL(this.preview);
      }

      if (this.pdfUrl) {
        URL.revokeObjectURL(this.pdfUrl);
      }

      this.file = null;
      this.preview = "";
      this.pdfUrl = "";

      this.$refs.fileInput.value = "";
    },

    formatSize(size) {
      const kb = size / 1024;

      if (kb < 1024) {
        return kb.toFixed(1) + " KB";
      }

      return (kb / 1024).toFixed(2) + " MB";
    },
  },
};
</script>

<style scoped>
.upload-file-overlay {
  position: fixed;
  inset: 0;

  background: rgba(15, 23, 42, 0.65);
  backdrop-filter: blur(10px);

  display: flex;
  align-items: center;
  justify-content: center;

  padding: 20px;
  z-index: 9999;
}

/* MODAL */

.upload-file-modal {
  width: 50vw;
  max-width: 720px;
  min-width: 320px;

  background: white;

  border-radius: 22px;

  overflow: hidden;

  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.25);
}

/* HEADER */

.upload-file-header {
  padding: 0px 10px;

  display: flex;
  justify-content: space-between;
  align-items: center;

  border-bottom: 1px solid #eee;
}

.upload-file-header h2 {
  margin: 0;

  font-size: 22px;
}

.upload-file-header p {
  margin: 4px 0 0;

  font-size: 14px;

  color: #64748b;
}

.upload-file-close {
  width: 38px;
  height: 38px;

  border: none;

  border-radius: 10px;

  background: #f1f5f9;

  cursor: pointer;
}

/* DROPZONE */

.upload-file-dropzone {
  margin: 16px;

  padding: 25px;

  border: 2px dashed #d1d5db;

  border-radius: 18px;

  text-align: center;

  cursor: pointer;

  transition: 0.3s;
}

.upload-file-dropzone.active {
  background: #eff6ff;

  border-color: #2563eb;
}

.upload-file-input {
  display: none;
}

/* EMPTY STATE */

.upload-file-icon {
  font-size: 50px;
}

.upload-file-empty h3 {
  margin: 10px 0;

  font-size: 20px;
}

.upload-file-empty p {
  margin: 5px 0;

  color: #64748b;
}

.upload-file-empty span {
  font-size: 13px;

  color: #94a3b8;
}

/* PREVIEW */

.upload-file-preview {
  width: 100%;
}

/* IMAGE + PDF SAME LOOK */

.upload-file-preview img,
.upload-file-pdf-preview {
  width: 100%;

  height: 45vh;

  max-height: 500px;

  border-radius: 14px;

  background: #f8fafc;

  overflow: hidden;
}

/* IMAGE */

.upload-file-preview img {
  object-fit: contain;

  display: block;
}

/* PDF */

.upload-file-pdf-preview {
  display: flex;

  justify-content: center;

  align-items: center;
}

/* PDF CANVAS */

.upload-file-pdf-preview canvas {
  width: auto !important;

  height: 100% !important;

  max-width: 100%;

  object-fit: contain;
}

/* FILE INFO */

.upload-file-name {
  margin-top: 12px;
}

.upload-file-name strong {
  display: block;

  overflow: hidden;

  text-overflow: ellipsis;

  white-space: nowrap;
}

.upload-file-name small {
  display: block;

  margin-top: 4px;

  color: #64748b;
}

/* REMOVE */

.upload-file-remove {
  margin-top: 15px;

  padding: 10px 20px;

  border: none;

  border-radius: 10px;

  background: #ef4444;

  color: white;

  cursor: pointer;
}

/* FOOTER */

.upload-file-footer {
  padding: 1px 30px;

  border-top: 1px solid #eee;

  display: flex;

  justify-content: flex-end;

  gap: 12px;
}

.btn-primary,
.btn-secondary {
  padding: 11px 22px;

  border: none;

  border-radius: 10px;

  font-weight: 600;

  cursor: pointer;
}

.btn-primary {
  background: #2563eb;

  color: white;
}

.btn-secondary {
  background: #e2e8f0;
}

.btn-primary:disabled {
  opacity: 0.5;
}

/* MOBILE */

@media (max-width: 768px) {
  .upload-file-modal {
    width: 95vw;

    border-radius: 18px;
  }

  .upload-file-dropzone {
    margin: 5px;

    padding: 1px 10px;
  }

  .upload-file-footer {
    flex-direction: column;
  }

  .btn-primary,
  .btn-secondary {
    width: 100%;
  }
}
</style>
