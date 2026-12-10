<template>
  <div v-if="visible" class="overlay" @click.self="close">
    <div class="modal-box">
      <div class="modal-header">
        <h4>Upload Signature / Certificate</h4>

        <button class="close" @click="close">✕</button>
      </div>

      <div class="modal-body">
        <p>
          Document:

          <strong>
            {{ document ? document.name : "" }}
          </strong>
        </p>

        <p class="type-label">
          {{ uploadTypeLabel }}
        </p>

        <input type="file" accept=".png,.jpg,.jpeg,.pdf" @change="selectFile" />

        <div v-if="file" class="file-preview">
          Selected:

          {{ file.name }}
        </div>

        <textarea
          v-model="remarks"
          rows="3"
          class="remarks"
          placeholder="Remarks (optional)"
        ></textarea>
      </div>

      <div class="modal-footer">
        <button class="cancel" @click="close">Cancel</button>

        <button class="upload" :disabled="!file" @click="submit">Upload</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "UploadSignatureModal",

  props: {
    visible: {
      type: Boolean,

      default: false,
    },

    document: {
      type: Object,

      default: null,
    },

    type: {
      type: String,

      default: "signature",
    },
  },

  data() {
    return {
      file: null,

      remarks: "",
    };
  },

  computed: {
    uploadTypeLabel() {
      switch (this.type) {
        case "coa":
          return "Upload Certificate of Appearance";

        case "dtr":
          return "Upload DTR Supervisor Signature";

        case "accomplishment":
          return "Upload Accomplishment Supervisor Signature";

        default:
          return "Upload Signature";
      }
    },
  },

  methods: {
    selectFile(event) {
      this.file = event.target.files[0];
    },

    submit() {
      if (!this.file) {
        return;
      }

      this.$emit(
        "upload",

        {
          document: this.document,

          type: this.type,

          file: this.file,

          remarks: this.remarks,
        }
      );

      this.close();
    },

    close() {
      this.file = null;

      this.remarks = "";

      this.$emit("close");
    },
  },
};
</script>

<style scoped>
.overlay {
  position: fixed;

  inset: 0;

  background: rgba(0, 0, 0, 0.45);

  display: flex;

  justify-content: center;

  align-items: center;

  z-index: 10000;
}

.modal-box {
  width: 430px;

  max-width: 95%;

  background: white;

  border-radius: 8px;

  overflow: hidden;
}

.modal-header {
  display: flex;

  justify-content: space-between;

  align-items: center;

  padding: 15px;

  background: #f8f9fa;

  border-bottom: 1px solid #ddd;
}

.close {
  border: none;

  background: #dc3545;

  color: white;

  width: 32px;

  height: 32px;

  border-radius: 50%;

  cursor: pointer;
}

.modal-body {
  padding: 20px;
}

.type-label {
  color: #555;

  font-size: 14px;
}

.file-preview {
  margin-top: 15px;

  padding: 10px;

  background: #f1f1f1;

  border-radius: 5px;
}

.remarks {
  width: 100%;

  margin-top: 15px;

  resize: none;

  padding: 10px;
}

.modal-footer {
  padding: 15px;

  display: flex;

  justify-content: flex-end;

  gap: 10px;

  border-top: 1px solid #ddd;
}

.cancel,
.upload {
  padding: 8px 18px;

  border: none;

  border-radius: 5px;

  color: white;

  cursor: pointer;
}

.cancel {
  background: #6c757d;
}

.upload {
  background: #198754;
}

.upload:disabled {
  opacity: 0.5;

  cursor: not-allowed;
}

@media (max-width: 768px) {
  .modal-box {
    width: 100%;

    border-radius: 0;
  }
}
</style>
