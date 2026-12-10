<template>
  <div class="modal-overlay" @click.self="closeModal">
    <div class="acknowledge-modal">
      <!-- =========================
           HEADER
      ========================== -->

      <div class="modal-header">
        <div>
          <h2>Acknowledgement of Completion</h2>

          <p>Provide the details of the completed posting activity.</p>
        </div>

        <button
          type="button"
          class="close-button"
          @click="closeModal"
          :disabled="submitting"
        >
          ×
        </button>
      </div>

      <!-- =========================
           CONTENT
      ========================== -->

      <div class="modal-body">
        <!-- =========================
             REQUEST INFORMATION
        ========================== -->

        <div class="form-section">
          <h3>Request Information</h3>

          <div class="form-row">
            <div class="form-group">
              <label>Requestor</label>

              <input type="text" :value="requestorName" disabled />
            </div>

            <div class="form-group">
              <label>ICT Personnel</label>

              <input type="text" :value="ictPersonnelName" disabled />
            </div>
          </div>

          <div class="form-group">
            <label>Date Requested</label>

            <input type="date" :value="formattedDateRequested" disabled />
          </div>
        </div>

        <!-- =========================
             COMPLETION DETAILS
        ========================== -->

        <div class="form-section">
          <h3>Completion Details</h3>

          <div class="form-group">
            <label>
              Date Completed / Posting Date
              <span class="required">*</span>
            </label>

            <input
              v-model="form.dateCompleted"
              type="date"
              :max="today"
              required
            />

            <small>
              Select the date when the posting/activity was completed.
            </small>
          </div>

          <div class="form-group">
            <label>
              Activity / Task
              <span class="required">*</span>
            </label>

            <textarea
              v-model="form.activity"
              rows="3"
              placeholder="e.g. Uploading of data in website"
            ></textarea>

            <small> Describe the work that was completed. </small>
          </div>
        </div>

        <!-- =========================
             PLATFORM
        ========================== -->

        <div class="form-section">
          <h3>Platform</h3>

          <p class="section-description">Where was the information posted?</p>

          <div class="option-grid">
            <label
              class="option-card"
              :class="{
                selected: form.platforms.includes('MGB Website'),
              }"
            >
              <input
                v-model="form.platforms"
                type="checkbox"
                value="MGB Website"
              />

              <span class="option-content">
                <strong>MGB Website</strong>

                <small> Official MGB website </small>
              </span>
            </label>

            <label
              class="option-card"
              :class="{
                selected: form.platforms.includes('Facebook Page'),
              }"
            >
              <input
                v-model="form.platforms"
                type="checkbox"
                value="Facebook Page"
              />

              <span class="option-content">
                <strong>Facebook Page</strong>

                <small> MGB official Facebook page </small>
              </span>
            </label>
          </div>

          <small class="help-text">
            If no platform is selected, MGB Website will be used by default.
          </small>
        </div>

        <!-- =========================
             CATEGORY
        ========================== -->

        <div class="form-section">
          <h3>Posting Category</h3>

          <p class="section-description">
            What type of information was posted?
          </p>

          <div class="option-grid">
            <label
              class="option-card"
              :class="{
                selected: form.categories.includes('Transparency Seal'),
              }"
            >
              <input
                v-model="form.categories"
                type="checkbox"
                value="Transparency Seal"
              />

              <span class="option-content">
                <strong>Transparency Seal</strong>

                <small> Transparency Seal documents and information </small>
              </span>
            </label>

            <label
              class="option-card"
              :class="{
                selected: form.categories.includes('Media Posting'),
              }"
            >
              <input
                v-model="form.categories"
                type="checkbox"
                value="Media Posting"
              />

              <span class="option-content">
                <strong>Media Posting</strong>

                <small> News, announcements, photos, and media </small>
              </span>
            </label>

            <label
              class="option-card"
              :class="{
                selected: form.categories.includes('Statistics'),
              }"
            >
              <input
                v-model="form.categories"
                type="checkbox"
                value="Statistics"
              />

              <span class="option-content">
                <strong>Statistics</strong>

                <small> Statistical reports and information </small>
              </span>
            </label>

            <label
              class="option-card"
              :class="{
                selected: form.categories.includes('Other'),
              }"
            >
              <input v-model="form.categories" type="checkbox" value="Other" />

              <span class="option-content">
                <strong>Other</strong>

                <small> Another type of posting </small>
              </span>
            </label>
          </div>

          <!-- OTHER -->

          <div v-if="form.categories.includes('Other')" class="other-category">
            <label>
              Specify Other Category
              <span class="required">*</span>
            </label>

            <input
              v-model="form.otherCategory"
              type="text"
              placeholder="e.g. Procurement Documents"
            />
          </div>
        </div>

        <!-- =========================
             NOTE
        ========================== -->

        <div class="form-section">
          <h3>Additional Information</h3>

          <div class="form-group">
            <label>
              Note
              <span class="optional">(Optional)</span>
            </label>

            <textarea
              v-model="form.note"
              rows="4"
              placeholder="Add any additional information about the completed activity..."
            ></textarea>
          </div>
        </div>

        <!-- =========================
             SUMMARY
        ========================== -->

        <div class="summary-section">
          <h3>Activity Summary</h3>

          <div class="summary">
            <div class="summary-item">
              <span class="summary-label"> Activity </span>

              <span class="summary-value">
                {{ form.activity || "—" }}
              </span>
            </div>

            <div class="summary-item">
              <span class="summary-label"> Date Completed </span>

              <span class="summary-value">
                {{ formattedCompletedDate || "—" }}
              </span>
            </div>

            <div class="summary-item">
              <span class="summary-label"> Platform </span>

              <span class="summary-value">
                {{ platformDescription }}
              </span>
            </div>

            <div class="summary-item">
              <span class="summary-label"> Category </span>

              <span class="summary-value">
                {{ categoryDescription }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- =========================
           FOOTER
      ========================== -->

      <div class="modal-footer">
        <button
          type="button"
          class="btn-secondary"
          @click="resetForm"
          :disabled="submitting"
        >
          Clear
        </button>

        <button
          type="button"
          class="btn-secondary"
          @click="closeModal"
          :disabled="submitting"
        >
          Cancel
        </button>

        <button
          type="button"
          class="btn-primary"
          @click="submitForm"
          :disabled="submitting"
        >
          <span v-if="submitting"> Saving... </span>

          <span v-else> Create Acknowledgement </span>
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";
import { API_BASE_URL } from "@/config";

export default {
  name: "AcknowledgeForm",

  props: {
    /*
     * IMPORTANT:
     * This comes from the selected service request.
     */
    serviceRequestId: {
      type: [Number, String],
      required: true,
    },

    requestorName: {
      type: String,
      required: true,
    },

    ictPersonnelName: {
      type: String,
      required: true,
    },

    dateRequested: {
      type: String,
      default: "",
    },
  },

  data() {
    return {
      submitting: false,

      form: {
        dateCompleted: "",

        activity: "",

        platforms: [],

        categories: [],

        otherCategory: "",

        note: "",
      },
    };
  },

  computed: {
    today() {
      const date = new Date();

      const year = date.getFullYear();

      const month = String(date.getMonth() + 1).padStart(2, "0");

      const day = String(date.getDate()).padStart(2, "0");

      return `${year}-${month}-${day}`;
    },

    formattedDateRequested() {
      if (!this.dateRequested) {
        return "";
      }

      return this.dateRequested.substring(0, 10);
    },

    selectedPlatforms() {
      if (!this.form.platforms.length) {
        return ["MGB Website"];
      }

      return this.form.platforms;
    },

    platformDescription() {
      return this.selectedPlatforms.join(" and ");
    },

    categoryDescription() {
      const categories = this.form.categories.filter(
        (category) => category !== "Other"
      );

      if (
        this.form.categories.includes("Other") &&
        this.form.otherCategory.trim()
      ) {
        categories.push(this.form.otherCategory.trim());
      }

      if (!categories.length) {
        return "General Website Posting";
      }

      return categories.join(", ");
    },

    formattedCompletedDate() {
      if (!this.form.dateCompleted) {
        return "";
      }

      const date = new Date(`${this.form.dateCompleted}T00:00:00`);

      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    },
  },

  methods: {
    closeModal() {
      if (this.submitting) {
        return;
      }

      this.$emit("close");
    },

    async submitForm() {
      /*
       * =========================
       * VALIDATION
       * =========================
       */

      if (!this.form.dateCompleted) {
        alert("Please select the date completed/posting date.");

        return;
      }

      if (!this.form.activity.trim()) {
        alert("Please enter the activity or task.");

        return;
      }

      if (
        this.form.categories.includes("Other") &&
        !this.form.otherCategory.trim()
      ) {
        alert("Please specify the other category.");

        return;
      }

      /*
       * =========================
       * DEFAULT PLATFORM
       * =========================
       */

      if (!this.form.platforms.length) {
        this.form.platforms = ["MGB Website"];
      }

      /*
       * =========================
       * API PAYLOAD
       * =========================
       *
       * MySQL is NOT storing arrays.
       *
       * Vue:
       *
       * ["MGB Website", "Facebook Page"]
       *
       * becomes:
       *
       * "MGB Website, Facebook Page"
       */

      const payload = {
        service_request_id: this.serviceRequestId,

        date: this.form.dateCompleted,

        date_completed: this.form.dateCompleted,

        activity: this.form.activity.trim(),

        platforms: this.form.platforms.join(", "),

        categories:
          this.form.categories
            .filter((category) => category !== "Other")
            .join(", ") || null,

        other_category: this.form.categories.includes("Other")
          ? this.form.otherCategory.trim()
          : null,

        note: this.form.note.trim() || null,
      };

      /*
       * =========================
       * CREATE
       * =========================
       */

      this.submitting = true;

      try {
        const response = await axios.post(
          `${API_BASE_URL}/acknowledgements`,
          payload
        );

        const acknowledgement = response.data.data;

        /*
         * Tell parent that creation
         * was successful.
         *
         * Parent can now refresh
         * the service-request table.
         */

        this.$emit("created", acknowledgement);

        /*
         * Close modal.
         */

        this.$emit("close");
      } catch (error) {
        console.error("Failed to create acknowledgement:", error);

        if (error.response && error.response.status === 422) {
          const errors = error.response.data.errors;

          const firstError = errors && Object.values(errors)[0];

          alert(firstError ? firstError[0] : "Please check the form.");
        } else {
          alert(
            error.response?.data?.message || "Failed to create acknowledgement."
          );
        }
      } finally {
        this.submitting = false;
      }
    },

    resetForm() {
      this.form = {
        dateCompleted: "",

        activity: "",

        platforms: [],

        categories: [],

        otherCategory: "",

        note: "",
      };
    },
  },
};
</script>

<style scoped>
/* =========================
   MODAL OVERLAY
========================= */

.modal-overlay {
  position: fixed;

  inset: 0;

  z-index: 9999;

  display: flex;

  align-items: center;

  justify-content: center;

  padding: 20px;

  box-sizing: border-box;

  background: rgba(0, 0, 0, 0.55);
}

/* =========================
   MODAL
========================= */

.acknowledge-modal {
  width: 760px;

  max-width: 100%;

  max-height: 92vh;

  display: flex;

  flex-direction: column;

  background: #ffffff;

  border-radius: 10px;

  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);

  overflow: hidden;

  font-family: Arial, Helvetica, sans-serif;

  color: #222;
}

/* =========================
   HEADER
========================= */

.modal-header {
  display: flex;

  align-items: flex-start;

  justify-content: space-between;

  gap: 20px;

  padding: 22px 25px;

  border-bottom: 1px solid #e5e7eb;

  background: #ffffff;
}

.modal-header h2 {
  margin: 0 0 5px;

  font-size: 20px;
}

.modal-header p {
  margin: 0;

  color: #777;

  font-size: 13px;
}

.close-button {
  width: 34px;

  height: 34px;

  border: none;

  border-radius: 50%;

  background: #f3f4f6;

  color: #555;

  font-size: 24px;

  line-height: 1;

  cursor: pointer;
}

.close-button:hover {
  background: #e5e7eb;
}

/* =========================
   BODY
========================= */

.modal-body {
  overflow-y: auto;

  padding: 25px;
}

/* =========================
   SECTIONS
========================= */

.form-section,
.summary-section {
  margin-bottom: 28px;
}

.form-section h3,
.summary-section h3 {
  margin: 0 0 15px;

  font-size: 16px;

  color: #333;
}

.section-description {
  margin: -7px 0 15px;

  color: #777;

  font-size: 13px;
}

/* =========================
   FORM ROW
========================= */

.form-row {
  display: grid;

  grid-template-columns: 1fr 1fr;

  gap: 15px;
}

/* =========================
   FORM
========================= */

.form-group {
  margin-bottom: 17px;
}

.form-group label,
.other-category label {
  display: block;

  margin-bottom: 7px;

  font-size: 13px;

  font-weight: 600;

  color: #333;
}

.form-group input[type="text"],
.form-group input[type="date"],
.form-group textarea,
.other-category input {
  width: 100%;

  box-sizing: border-box;

  padding: 10px 12px;

  border: 1px solid #d1d5db;

  border-radius: 6px;

  background: #fff;

  font-family: Arial, Helvetica, sans-serif;

  font-size: 14px;

  outline: none;
}

.form-group input:focus,
.form-group textarea:focus,
.other-category input:focus {
  border-color: #1976d2;
}

.form-group input:disabled {
  background: #f5f5f5;

  color: #777;

  cursor: not-allowed;
}

.form-group textarea {
  resize: vertical;
}

.form-group small,
.help-text {
  display: block;

  margin-top: 6px;

  color: #888;

  font-size: 12px;
}

.required {
  color: #d32f2f;
}

.optional {
  font-weight: normal;

  color: #999;
}

/* =========================
   OPTION CARDS
========================= */

.option-grid {
  display: grid;

  grid-template-columns: 1fr 1fr;

  gap: 10px;
}

.option-card {
  display: flex;

  align-items: center;

  gap: 10px;

  min-height: 65px;

  padding: 12px;

  box-sizing: border-box;

  border: 1px solid #ddd;

  border-radius: 7px;

  background: #fafafa;

  cursor: pointer;

  transition: all 0.15s ease;
}

.option-card:hover {
  border-color: #aaa;

  background: #f5f5f5;
}

.option-card.selected {
  border-color: #1976d2;

  background: #f0f7ff;
}

.option-card input {
  width: 16px;

  height: 16px;

  margin: 0;

  flex-shrink: 0;
}

.option-content {
  display: flex;

  flex-direction: column;

  gap: 3px;
}

.option-content strong {
  font-size: 14px;
}

.option-content small {
  color: #888;

  font-size: 11px;
}

/* =========================
   OTHER
========================= */

.other-category {
  margin-top: 15px;

  padding: 15px;

  background: #f8f9fa;

  border-radius: 6px;
}

/* =========================
   SUMMARY
========================= */

.summary-section {
  padding: 18px;

  border: 1px solid #e1e5e9;

  border-radius: 7px;

  background: #f8fafc;
}

.summary {
  display: flex;

  flex-direction: column;

  gap: 10px;
}

.summary-item {
  display: grid;

  grid-template-columns: 150px 1fr;

  gap: 15px;

  font-size: 13px;
}

.summary-label {
  color: #777;
}

.summary-value {
  font-weight: 600;

  color: #333;

  word-break: break-word;
}

/* =========================
   FOOTER
========================= */

.modal-footer {
  display: flex;

  justify-content: flex-end;

  gap: 10px;

  padding: 16px 25px;

  border-top: 1px solid #e5e7eb;

  background: #fafafa;
}

.modal-footer button {
  padding: 10px 18px;

  border-radius: 6px;

  border: none;

  font-size: 14px;

  cursor: pointer;
}

.btn-primary {
  background: #1976d2;

  color: #fff;
}

.btn-primary:hover {
  background: #1565c0;
}

.btn-primary:disabled {
  opacity: 0.6;

  cursor: not-allowed;
}

.btn-secondary {
  background: #eeeeee;

  color: #333;
}

.btn-secondary:hover {
  background: #e0e0e0;
}

.btn-secondary:disabled {
  opacity: 0.6;

  cursor: not-allowed;
}

/* =========================
   MOBILE
========================= */

@media (max-width: 650px) {
  .modal-overlay {
    padding: 10px;

    align-items: flex-end;
  }

  .acknowledge-modal {
    max-height: 95vh;

    border-radius: 10px 10px 0 0;
  }

  .modal-body {
    padding: 20px;
  }

  .modal-header {
    padding: 18px 20px;
  }

  .modal-footer {
    padding: 14px 20px;
  }

  .form-row,
  .option-grid {
    grid-template-columns: 1fr;
  }

  .summary-item {
    grid-template-columns: 1fr;

    gap: 3px;
  }
}
</style>
