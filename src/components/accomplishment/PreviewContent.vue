<template>
  <div class="preview-content-wrapper" v-if="document">
    <!-- FILE PREVIEW -->

    <div class="file-area">
      <iframe v-if="isPdf" :src="fileUrl" class="pdf-viewer"></iframe>

      <img v-else-if="isImage" :src="fileUrl" class="image-viewer" />

      <div v-else class="no-file">No preview available</div>
    </div>

    <!-- DOCUMENT DETAILS -->

    <div class="details-area">
      <h4>
        {{ document.name }}
      </h4>

      <div class="status-row">
        <strong> Status: </strong>

        <span class="status" :class="document.data.status.toLowerCase()">
          {{ document.data.status }}
        </span>
      </div>

      <!-- COMMON DETAILS -->

      <div class="info-box">
        <p v-if="document.data.month">
          <strong> Month: </strong>

          {{ document.data.month }}
        </p>

        <p v-if="document.data.remarks">
          <strong> Remarks: </strong>

          {{ document.data.remarks }}
        </p>
      </div>

      <!-- TRAVEL ORDER DETAILS -->

      <div v-if="document.type === 'travel_order'" class="info-box">
        <h5>Travel Order</h5>

        <p>
          <strong> Destination: </strong>

          {{ document.data.destination }}
        </p>

        <p>
          <strong> Purpose: </strong>

          {{ document.data.purpose }}
        </p>

        <p>
          <strong> Departure: </strong>

          {{ document.data.departure }}
        </p>

        <p>
          <strong> Arrival: </strong>

          {{ document.data.arrival }}
        </p>
      </div>

      <!-- LEAVE DETAILS -->

      <div v-if="document.type === 'leave'" class="info-box">
        <h5>Leave Form</h5>

        <p>
          <strong> Type: </strong>

          {{ document.data.type }}
        </p>

        <p>
          <strong> Dates: </strong>

          {{ document.data.dates }}
        </p>
      </div>

      <!-- SPECIAL ORDER -->

      <div v-if="document.type === 'special_order'" class="info-box">
        <h5>Special Order</h5>

        <p>
          <strong> Subject: </strong>

          {{ document.data.subject }}
        </p>
      </div>

      <!-- ACTION BUTTONS -->

      <div class="actions-box">
        <h5>Actions</h5>

        <button
          v-for="button in document.data.actions"
          :key="button.action"
          class="action-btn"
          @click="execute(button.action)"
        >
          {{ button.label }}
        </button>
      </div>

      <!-- REMARKS -->

      <div class="remarks-box">
        <h5>Remarks</h5>

        <textarea v-model="remarks" rows="4" class="remarks"></textarea>

        <button class="save-btn" @click="saveRemarks">Save Remarks</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "PreviewContent",

  props: {
    document: {
      type: Object,

      required: true,
    },
  },

  data() {
    return {
      remarks: "",
    };
  },

  watch: {
    document: {
      immediate: true,

      handler(value) {
        if (value) {
          this.remarks = value.data.remarks || "";
        }
      },
    },
  },

  computed: {
    fileUrl() {
      if (!this.document) {
        return null;
      }

      let file = this.document.data.pdf || this.document.data.file;

      if (!file) {
        return null;
      }

      return "/storage/documents/" + file;
    },

    isPdf() {
      return this.fileUrl
        ? this.fileUrl

            .toLowerCase()

            .endsWith(".pdf")
        : false;
    },

    isImage() {
      if (!this.fileUrl) {
        return false;
      }

      return [".png", ".jpg", ".jpeg"].some((ext) =>
        this.fileUrl

          .toLowerCase()

          .endsWith(ext)
      );
    },
  },

  methods: {
    execute(action) {
      this.$emit(
        "action",

        {
          action,

          document: this.document,
        }
      );
    },

    saveRemarks() {
      this.$emit(
        "action",

        {
          action: "save_remarks",

          document: this.document,

          remarks: this.remarks,
        }
      );
    },
  },
};
</script>

<style scoped>
.preview-content-wrapper {
  padding: 20px;
}

.file-area {
  height: 400px;

  border: 1px solid #ddd;

  margin-bottom: 20px;

  background: #fafafa;
}

.pdf-viewer {
  width: 100%;

  height: 100%;

  border: 0;
}

.image-viewer {
  max-width: 100%;

  max-height: 100%;

  display: block;

  margin: auto;
}

.no-file {
  height: 100%;

  display: flex;

  align-items: center;

  justify-content: center;

  color: #777;
}

.status {
  padding: 5px 12px;

  border-radius: 15px;

  margin-left: 8px;

  font-weight: bold;
}

.status.complete {
  background: #d1e7dd;

  color: #0f5132;
}

.status.incomplete {
  background: #f8d7da;

  color: #842029;
}

.info-box {
  border-bottom: 1px solid #ddd;

  padding-bottom: 15px;

  margin-bottom: 15px;
}

.action-btn {
  margin: 5px;

  padding: 8px 12px;

  border: 0;

  border-radius: 5px;

  background: #0d6efd;

  color: white;

  cursor: pointer;
}

.action-btn:hover {
  background: #084298;
}

.remarks {
  width: 100%;

  resize: none;
}

.save-btn {
  margin-top: 10px;

  background: #ffc107;

  border: 0;

  padding: 8px 15px;

  border-radius: 5px;
}

@media (max-width: 768px) {
  .file-area {
    height: 300px;
  }
}
</style>
