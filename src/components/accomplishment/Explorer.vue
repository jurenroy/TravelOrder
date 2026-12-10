<template>
  <div class="explorer-wrapper">
    <div class="explorer-panel notprintable" style="width: max-content">
      <div class="explorer-header">📁 Monthly Submission Compilation</div>

      <div class="explorer-body">
        <TreeNode
          class="notprintable"
          v-for="item in items"
          :key="makeKey(item)"
          :node="item"
          :selected-key="selectedKey"
          @select="openDocument"
          @upload="openUpload"
        />
      </div>
    </div>

    <div v-if="selectedDocument" class="preview-panel desktop-preview">
      <div class="preview-header notprintable">
        <span>{{ selectedDocument.name }}</span>

        <button class="close-preview" @click="closePreview">✕</button>
      </div>

      <div class="preview-body">
        <DocumentDetails
          :document="selectedDocument"
          @uploaded="handleUploaded"
        />
      </div>
    </div>

    <PreviewModal
      class="notprintable"
      v-if="mobilePreview && selectedDocument"
      :visible="mobilePreview"
      :document="selectedDocument"
      @close="mobilePreview = false"
      @action="handleAction"
    />

    <UploadFileModal
      class="notprintable"
      v-if="showUpload"
      :visible="showUpload"
      :folder="uploadFolder"
      @close="showUpload = false"
      @upload="uploadFile"
    />

    <UploadSignatureModal
      class="notprintable"
      v-if="showSignature && selectedDocument"
      :visible="showSignature"
      :document="selectedDocument"
      :type="signatureType"
      @close="showSignature = false"
      @upload="uploadSignature"
    />

    <RemarksModal
      class="notprintable"
      v-if="showRemarks && selectedDocument"
      :visible="showRemarks"
      :document="selectedDocument"
      @close="showRemarks = false"
      @save="saveRemarks"
    />

    <ConfirmActionModal
      class="notprintable"
      v-if="showConfirm && selectedDocument"
      :visible="showConfirm"
      :document="selectedDocument"
      :action="confirmAction"
      @close="showConfirm = false"
      @confirm="confirmedAction"
    />
  </div>
</template>

<script>
import TreeNode from "./TreeNode.vue";
import PreviewModal from "./PreviewModal.vue";
import UploadFileModal from "./modals/UploadFileModal.vue";
import UploadSignatureModal from "./modals/UploadSignatureModal.vue";
import RemarksModal from "./modals/RemarksModal.vue";
import ConfirmActionModal from "./modals/ConfirmActionModal.vue";
import DocumentDetails from "./DocumentDetails.vue";

export default {
  name: "Explorer",

  components: {
    TreeNode,
    PreviewModal,
    UploadFileModal,
    UploadSignatureModal,
    RemarksModal,
    ConfirmActionModal,
    DocumentDetails,
  },

  props: {
    items: {
      type: Array,
      required: true,
    },
  },

  data() {
    return {
      selectedKey: null,

      selectedDocument: null,

      mobilePreview: false,

      showUpload: false,

      uploadFolder: null,

      showSignature: false,

      signatureType: "signature",

      showRemarks: false,

      showConfirm: false,

      confirmAction: "",
    };
  },

  methods: {
    handleUploaded(response) {
      this.$emit("uploaded");
      this.selectedDocument = null;
    },
    makeKey(node) {
      return `${node.type}-${node.id || node.name}`;
    },

    openDocument(document) {
      if (!document) {
        return;
      }

      this.selectedDocument = document;

      // SAME KEY AS TREE NODE
      this.selectedKey = this.makeKey(document);

      if (window.innerWidth <= 768) {
        this.mobilePreview = true;
      }
    },

    closePreview() {
      this.selectedDocument = null;

      this.selectedKey = null;
    },

    openUpload(folder) {
      this.uploadFolder = folder;

      this.showUpload = true;
    },

    handleAction(payload) {
      if (!payload) {
        return;
      }

      let action = payload.action;

      let document = payload.document;

      if (document) {
        this.selectedDocument = document;

        this.selectedKey = this.makeKey(document);
      }

      this.$emit("action", payload);
    },

    confirmedAction(payload) {
      this.$emit("action", payload);
    },

    uploadFile(payload) {
      this.$emit("action", {
        action: "upload_file",

        ...payload,
      });
    },

    uploadSignature(payload) {
      this.$emit("action", {
        action: "upload_signature",

        ...payload,
      });
    },

    saveRemarks(payload) {
      this.$emit("action", {
        action: "save_remarks",

        ...payload,
      });
    },
  },
};
</script>
<style>
.explorer-wrapper {
  display: flex;
  width: 100%;
  min-height: 70vh;
}

/* DESKTOP */
.desktop-preview {
  position: fixed;
  margin-top: 50px;
  margin-right: 0.7%;
  top: 0;
  right: 0;

  width: 45%;
  height: 70vh;

  background: white;

  border-left: 1px solid #ddd;

  z-index: 999;

  display: flex;
  flex-direction: column;
}

.preview-header {
  height: 60px;

  flex-shrink: 0;

  display: flex;
  align-items: center;
  justify-content: space-between;

  padding: 0 15px;

  background: #f8f9fa;

  border-bottom: 1px solid #ddd;
}

.close-preview {
  border: none;

  background: #dc3545;

  color: white;

  border-radius: 50%;

  width: 32px;

  height: 32px;

  cursor: pointer;
}

/* MOBILE POPUP */
@media (max-width: 768px) {
  .desktop-preview {
    position: fixed;

    top: 50%;
    left: 50%;

    transform: translate(-50%, -50%);

    width: 90%;
    height: 70vh;

    border-radius: 12px;

    z-index: 9999;
  }

  .desktop-preview::before {
    content: "";

    position: fixed;

    inset: 0;

    background: rgba(0, 0, 0, 0.45);

    z-index: -1;
  }
}
@media print {
  .notprintable {
    display: none !important;
  }
  .explorer-wrapper {
    all: unset !important;
  }
  .desktop-preview {
    all: unset !important;
  }
}
</style>
