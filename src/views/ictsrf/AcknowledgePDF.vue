<template>
  <div class="acknowledge-pdf-page">
    <!-- =========================
         LOADING
    ========================== -->

    <div v-if="loading" class="state-message">Loading acknowledgement...</div>

    <!-- =========================
         ERROR
    ========================== -->

    <div v-else-if="error" class="state-message error">
      <h3>Unable to load acknowledgement</h3>

      <p>
        {{ error }}
      </p>

      <button type="button" class="btn-secondary" @click="fetchAcknowledgement">
        Try Again
      </button>
    </div>

    <!-- =========================
         DOCUMENT
    ========================== -->

    <template v-else-if="acknowledgement">
      <!-- ACTIONS -->

      <!-- =========================
           A4 DOCUMENT
      ========================== -->

      <div ref="document" class="document">
        <!-- HEADER -->

        <div class="document-header">
          <div class="agency-name">MINES AND GEOSCIENCES BUREAU</div>

          <div class="agency-subtitle">Regional Office</div>

          <div class="document-type">ACKNOWLEDGEMENT OF COMPLETION</div>
        </div>

        <!-- MEMO INFORMATION -->

        <div class="memo-information">
          <div class="memo-row">
            <span class="memo-label"> TO: </span>

            <span class="memo-value">
              {{ acknowledgement.requestorName || "N/A" }}
            </span>
          </div>

          <div class="memo-row">
            <span class="memo-label"> FROM: </span>

            <span class="memo-value">
              {{ acknowledgement.ictPersonnelName || "N/A" }}
            </span>
          </div>

          <div class="memo-row">
            <span class="memo-label"> DATE: </span>

            <span class="memo-value">
              {{ formattedCompletedDate }}
            </span>
          </div>

          <div class="memo-row">
            <span class="memo-label"> RE: </span>

            <span class="memo-value">
              {{ generatedSubject }}
            </span>
          </div>
        </div>

        <div class="divider"></div>

        <!-- BODY -->

        <div class="document-body">
          <p>
            This memorandum serves to formally acknowledge that
            <strong>
              {{ acknowledgement.ictPersonnelName || "N/A" }}
            </strong>
            has successfully completed the requested posting activity on
            <strong>
              {{ platformDescription }}
            </strong>
            as of
            <strong> {{ formattedCompletedDate }} </strong>.
          </p>

          <p>
            The completed activity involved
            <strong> {{ acknowledgement.activity || "N/A" }} </strong>.
          </p>

          <p v-if="categoryDescription">
            The activity was classified under
            <strong> {{ categoryDescription }} </strong>.
          </p>

          <!-- OPTIONAL NOTE -->

          <div v-if="acknowledgement.note" class="note-section">
            <p class="note-label">Additional Note:</p>

            <p>
              {{ acknowledgement.note }}
            </p>
          </div>

          <p>
            This acknowledgement is issued as confirmation of the completed task
            and for documentation and record-keeping purposes.
          </p>
        </div>

        <!-- COMPLETION DETAILS -->

        <div class="completion-details">
          <div class="detail-title">COMPLETION DETAILS</div>

          <div class="detail-row">
            <span class="detail-label"> Activity: </span>

            <span>
              {{ acknowledgement.activity || "N/A" }}
            </span>
          </div>

          <div class="detail-row">
            <span class="detail-label"> Date Completed: </span>

            <span>
              {{ formattedCompletedDate }}
            </span>
          </div>

          <div class="detail-row">
            <span class="detail-label"> Platform: </span>

            <span>
              {{ platformDescription }}
            </span>
          </div>

          <div class="detail-row">
            <span class="detail-label"> Category: </span>

            <span>
              {{ categoryDescription || "General Website Posting" }}
            </span>
          </div>

          <div class="detail-row">
            <span class="detail-label"> Requested By: </span>

            <span>
              {{ acknowledgement.requestorName || "N/A" }}
            </span>
          </div>

          <div class="detail-row">
            <span class="detail-label"> Serviced By: </span>

            <span>
              {{ acknowledgement.ictPersonnelName || "N/A" }}
            </span>
          </div>
        </div>

        <!-- SIGNATURE -->

        <div class="signature-section">
          <!-- SIGNATURE IMAGE -->
          <div v-if="acknowledgement.signature" class="signature-image-wrapper">
            <img
              :src="signatureUrl"
              :alt="`${acknowledgement.ictPersonnelName || 'ICT Personnel'} signature`"
              class="signature-image"
            />
          </div>

          <!-- FALLBACK IF NO SIGNATURE -->
          <div v-else class="signature-line">
            {{ acknowledgement.ictPersonnelName || "N/A" }}
          </div>

          <!-- NAME -->
          <div class="signature-name">
            {{ acknowledgement.ictPersonnelName || "N/A" }}
          </div>

          <div class="signature-title">ICT Personnel</div>
        </div>

        <!-- FOOTER -->

        <div class="document-footer">
          <span> Acknowledgement of Completion </span>

          <span>
            {{ acknowledgementReference }}
          </span>
        </div>
      </div>
    </template>
  </div>
</template>

<script>
import { API_BASE_URL } from "@/config";
import axios from "axios";

export default {
  name: "AcknowledgePDF",

  emits: ["close"],

  props: {
    /*
     * ID coming from the PARENT.
     *
     * Example:
     *
     * <AcknowledgePDF
     *   :acknowledgement-id="selectedAcknowledgementId"
     * />
     */
    acknowledgementId: {
      type: [Number, String],
      required: true,
    },
  },

  data() {
    return {
      acknowledgement: null,

      loading: false,

      error: null,
    };
  },

  computed: {
    signatureUrl() {
      if (!this.acknowledgement || !this.acknowledgement.signature) {
        return "";
      }

      return `${API_BASE_URL}/storage/${this.acknowledgement.signature}`;
    },
    /*
     * =========================
     * COMPLETED DATE
     * =========================
     */
    formattedCompletedDate() {
      if (!this.acknowledgement || !this.acknowledgement.date_completed) {
        return "";
      }

      const date = new Date(this.acknowledgement.date_completed);

      if (isNaN(date.getTime())) {
        return "";
      }

      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    },

    /*
     * =========================
     * PLATFORM
     * =========================
     *
     * API:
     *
     * "MGB Website, Facebook Page"
     */
    platformDescription() {
      if (!this.acknowledgement || !this.acknowledgement.platforms) {
        return "MGB Website";
      }

      return this.acknowledgement.platforms;
    },

    /*
     * =========================
     * CATEGORY
     * =========================
     *
     * API:
     *
     * "Media Posting"
     */
    categoryDescription() {
      if (!this.acknowledgement || !this.acknowledgement.categories) {
        return "";
      }

      let category = this.acknowledgement.categories;

      if (Array.isArray(category)) {
        category = category.join(", ");
      }

      if (category === "Other" && this.acknowledgement.other_category) {
        return this.acknowledgement.other_category;
      }

      if (category.includes("Other") && this.acknowledgement.other_category) {
        category = category.replace(
          "Other",
          this.acknowledgement.other_category
        );
      }

      return category;
    },

    /*
     * =========================
     * SUBJECT
     * =========================
     */
    generatedSubject() {
      if (!this.acknowledgement) {
        return "";
      }

      const activity =
        this.acknowledgement.activity || "Website Posting Activity";

      const platform = this.platformDescription || "MGB Website";

      const category = this.categoryDescription;

      if (platform.includes("MGB Website") && category) {
        return `${activity} — ${platform} (${category})`;
      }

      return `${activity} — ${platform}`;
    },

    /*
     * =========================
     * REFERENCE
     * =========================
     */
    acknowledgementReference() {
      if (!this.acknowledgement) {
        return "";
      }

      return (
        this.acknowledgement.referenceNumber ||
        this.acknowledgement.reference_number ||
        this.acknowledgement.id ||
        ""
      );
    },
  },

  mounted() {
    this.fetchAcknowledgement();
  },

  watch: {
    /*
     * If parent changes:
     *
     * selectedAcknowledgementId
     *
     * the child fetches the new acknowledgement.
     */
    acknowledgementId: {
      immediate: false,

      handler(newId, oldId) {
        if (newId && newId !== oldId) {
          this.fetchAcknowledgement();
        }
      },
    },
  },

  methods: {
    /*
     * =========================
     * FETCH
     * =========================
     */
    async fetchAcknowledgement() {
      console.log(this.acknowledgementId);
      if (!this.acknowledgementId) {
        return;
      }

      this.loading = true;
      this.error = null;
      this.acknowledgement = null;

      try {
        const response = await axios.get(
          `${API_BASE_URL}/acknowledgements/${this.acknowledgementId}`
        );

        console.log("Acknowledgement response:", response.data);

        this.acknowledgement = response.data.data || response.data;
      } catch (error) {
        console.error("Failed to fetch acknowledgement:", error);

        if (error.response && error.response.status === 404) {
          this.error = "The acknowledgement record could not be found.";
        } else if (
          error.response &&
          error.response.data &&
          error.response.data.message
        ) {
          this.error = error.response.data.message;
        } else {
          this.error = "An error occurred while loading the acknowledgement.";
        }
      } finally {
        this.loading = false;
      }
    },

    /*
     * =========================
     * PRINT
     * =========================
     */
    printDocument() {
      window.print();
    },
  },
};
</script>

<style scoped>
.acknowledge-pdf-page {
  min-height: 90vh;
  padding: 30px;
  box-sizing: border-box;
  background: #ffffff;
  font-family: Arial, Helvetica, sans-serif;
  display: none;
}

.state-message {
  width: 700px;
  max-width: 100%;
  margin: 100px auto;
  padding: 30px;
  box-sizing: border-box;
  background: #fff;
  border-radius: 8px;
  text-align: center;
  color: #666;
}

.state-message.error {
  color: #b71c1c;
}

.state-message h3 {
  margin-top: 0;
}

.document {
  width: 210mm;
  min-height: 290mm;
  max-width: 100%;
  margin: 0 auto;
  padding: 45px 55px;
  box-sizing: border-box;
  background: #fff;
  color: #111;
  font-family: "Times New Roman", Times, serif;
  line-height: 1.6;
  position: relative;
  box-shadow: 0 4px 18px rgba(0, 0, 0, 0.15);
}

.document-header {
  text-align: center;
  margin-bottom: 35px;
}

.agency-name {
  font-size: 16px;
  font-weight: bold;
  text-transform: uppercase;
}

.agency-subtitle {
  font-size: 13px;
  margin-top: 2px;
}

.document-type {
  margin-top: 25px;
  font-size: 18px;
  font-weight: bold;
  text-decoration: underline;
}

.memo-information {
  margin-bottom: 25px;
  font-size: 14px;
}

.memo-row {
  display: flex;
  margin-bottom: 7px;
}

.memo-label {
  width: 65px;
  flex-shrink: 0;
  font-weight: bold;
}

.memo-value {
  flex: 1;
}

.divider {
  border-top: 1px solid #222;
  margin-bottom: 28px;
}

.document-body {
  font-size: 15px;
}

.document-body p {
  margin: 0 0 20px;
  text-align: justify;
}

.note-section {
  margin: 5px 0 20px;
  padding: 12px 15px;
  border-left: 3px solid #555;
  background: #f7f7f7;
}

.note-section p {
  margin-bottom: 5px;
}

.note-label {
  font-weight: bold;
}

.completion-details {
  margin-top: 35px;
  padding: 15px 18px;
  border: 1px solid #bbb;
  font-size: 13px;
}

.detail-title {
  margin-bottom: 12px;
  font-size: 13px;
  font-weight: bold;
  text-transform: uppercase;
}

.detail-row {
  display: grid;
  grid-template-columns: 125px 1fr;
  gap: 10px;
  margin-bottom: 7px;
}

.detail-label {
  font-weight: bold;
}

/* =========================
   SIGNATURE
========================= */

.signature-section {
  margin-top: 0px;

  width: 300px;
}

.signature-image-wrapper {
  height: 75px;

  display: flex;

  align-items: flex-end;

  margin-bottom: 5px;
}

.signature-image {
  display: block;

  max-width: 220px;

  max-height: 70px;

  width: auto;

  height: auto;

  object-fit: contain;
}

.signature-name {
  font-size: 15px;

  font-weight: bold;

  border-bottom: 1px solid #222;

  padding-bottom: 5px;
}

.signature-title {
  margin-top: 4px;

  font-size: 12px;
}

.document-footer {
  position: absolute;
  bottom: 25px;
  left: 55px;
  right: 55px;
  padding-top: 8px;
  border-top: 1px solid #ccc;
  display: flex;
  justify-content: space-between;
  font-size: 10px;
  color: #777;
}

@media print {
  @page {
    size: A4;
    margin: 0;
  }

  body {
    margin: 0;
    padding: 0;
    background: #fff;
  }

  .acknowledge-pdf-page {
    padding: 0;
    background: #fff;
    display: flex;
  }

  .no-print {
    display: none !important;
  }

  .document {
    width: 210mm;
    min-height: 290mm;
    max-width: none;
    margin: 0;
    padding: 45px 55px;
    box-shadow: none;
  }
}
</style>
