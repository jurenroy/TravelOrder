<template>
  <div v-if="visible" class="overlay" @click.self="close">
    <div class="modal-box">
      <div class="modal-header">
        <h4>Upload Document</h4>

        <button class="close" @click="close">✕</button>
      </div>

      <div class="modal-body">
        <p>
          Upload to:

          <strong>
            {{ folder ? folder.name : "" }}
          </strong>
        </p>

        <input type="file" accept=".pdf,.png,.jpg,.jpeg" @change="selectFile" />

        <div v-if="file" class="file-info">
          Selected:

          {{ file.name }}
        </div>

        <textarea
          v-model="remarks"
          class="remarks"
          placeholder="Remarks (optional)"
          rows="3"
        ></textarea>
      </div>

      <div class="modal-footer">
        <button class="cancel" @click="close">Cancel</button>

        <button class="upload" :disabled="!file" @click="upload">Upload</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "UploadFileModal",

  props: {
    visible: {
      type: Boolean,

      default: false,
    },

    folder: {
      type: Object,

      default: null,
    },
  },

  data() {
    return {
      file: null,

      remarks: "",
    };
  },

  methods: {
    selectFile(event) {
      this.file = event.target.files[0];
    },

    upload() {
      if (!this.file) {
        return;
      }

      this.$emit(
        "upload",

        {
          folder: this.folder,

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

  z-index: 9999;
}

.modal-box {
  width: 420px;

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

.file-info {
  margin-top: 15px;

  padding: 10px;

  background: #f1f1f1;

  border-radius: 5px;
}

.remarks {
  margin-top: 15px;

  width: 100%;

  resize: none;
}

.modal-footer {
  display: flex;

  justify-content: flex-end;

  gap: 10px;

  padding: 15px;

  border-top: 1px solid #ddd;
}

.cancel,
.upload {
  padding: 8px 18px;

  border: none;

  border-radius: 5px;

  cursor: pointer;
}

.cancel {
  background: #6c757d;

  color: white;
}

.upload {
  background: #198754;

  color: white;
}

.upload:disabled {
  opacity: 0.5;

  cursor: not-allowed;
}

@media (max-width: 768px) {
  .modal-box {
    width: 100%;

    height: auto;

    border-radius: 0;
  }
}
</style>
