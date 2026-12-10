<template>
  <div v-if="visible" class="preview-overlay" @click.self="close">
    <div class="preview-modal">
      <div class="preview-header">
        <div>📄 {{ document.name }}</div>

        <button class="close-btn" @click="close">✕</button>
      </div>

      <div class="preview-body">
        <!-- FILE PREVIEW -->

        <div class="file-preview">
          <iframe v-if="isPdf" :src="fileUrl" class="pdf-frame"></iframe>

          <img v-else-if="isImage" :src="fileUrl" class="image-preview" />

          <div v-else class="no-preview">Preview not available</div>
        </div>

        <!-- INFORMATION -->

        <div class="document-info">
          <h5>Document Information</h5>

          <p>
            <strong>Status:</strong>

            {{ document.data.status }}
          </p>

          <p v-if="document.data.remarks">
            <strong>Remarks:</strong>

            {{ document.data.remarks }}
          </p>
        </div>

        <!-- ACTIONS -->

        <div class="actions">
          <h5>Actions</h5>

          <button
            v-for="button in document.data.actions"
            :key="button.action"
            class="btn btn-primary action-btn"
            @click="execute(button.action)"
          >
            {{ button.label }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "PreviewModal",

  props: {
    visible: {
      type: Boolean,

      default: false,
    },

    document: {
      type: Object,

      default: null,
    },
  },

  computed: {
    fileUrl() {
      if (!this.document) {
        return null;
      }

      return (
        "/storage/documents/" +
        (this.document.data.pdf || this.document.data.file)
      );
    },

    isPdf() {
      if (!this.fileUrl) {
        return false;
      }

      return this.fileUrl

        .toLowerCase()

        .endsWith(".pdf");
    },

    isImage() {
      if (!this.fileUrl) {
        return false;
      }

      return (
        this.fileUrl

          .toLowerCase()

          .endsWith(".jpg") ||
        this.fileUrl

          .toLowerCase()

          .endsWith(".jpeg") ||
        this.fileUrl

          .toLowerCase()

          .endsWith(".png")
      );
    },
  },

  methods: {
    close() {
      this.$emit("close");
    },

    execute(action) {
      this.$emit(
        "action",

        {
          action: action,

          document: this.document,
        }
      );
    },
  },
};
</script>

<style scoped>
.preview-overlay {
  position: fixed;

  inset: 0;

  background: rgba(0, 0, 0, 0.5);

  display: flex;

  justify-content: center;

  align-items: center;

  z-index: 9999;
}

.preview-modal {
  background: white;

  width: 90%;

  height: 90%;

  border-radius: 8px;

  display: flex;

  flex-direction: column;

  overflow: hidden;
}

.preview-header {
  display: flex;

  justify-content: space-between;

  align-items: center;

  padding: 15px;

  background: #f8f9fa;

  border-bottom: 1px solid #ddd;

  font-weight: bold;
}

.close-btn {
  border: none;

  background: #dc3545;

  color: white;

  width: 35px;

  height: 35px;

  border-radius: 50%;

  cursor: pointer;
}

.preview-body {
  flex: 1;

  overflow: hidden;

  padding: 20px;
}

.file-preview {
  height: 500px;

  border: 1px solid #ddd;

  margin-bottom: 20px;
}

.pdf-frame {
  width: 100%;

  height: 100%;

  border: none;
}

.image-preview {
  max-width: 100%;

  max-height: 100%;

  display: block;

  margin: auto;
}

.no-preview {
  height: 100%;

  display: flex;

  justify-content: center;

  align-items: center;

  color: #777;
}

.action-btn {
  margin: 5px;
}

@media (max-width: 768px) {
  .preview-modal {
    width: 100%;

    height: 100%;

    border-radius: 0;
  }

  .file-preview {
    height: 350px;
  }
}
</style>
