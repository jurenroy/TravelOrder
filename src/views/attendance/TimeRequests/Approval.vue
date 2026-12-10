<template>
  <!-- Approval Modal -->
  <div
    v-if="visible"
    class="timerequest_modal_overlay"
    @click.self="closeModal"
  >
    <div class="timerequest_approval_modal">
      <!-- ============================= -->
      <!-- HEADER -->
      <!-- ============================= -->

      <div class="timerequest_modal_header">
        <div>
          <h2 class="timerequest_modal_title">Time Request Approval</h2>

          <p class="timerequest_modal_subtitle">
            Review and approve or reject time log entries.
          </p>
        </div>

        <button
          type="button"
          class="timerequest_modal_close"
          @click="closeModal"
        >
          ×
        </button>
      </div>

      <!-- ============================= -->
      <!-- REQUEST INFORMATION -->
      <!-- ============================= -->

      <div class="timerequest_request_info">
        

        <div class="timerequest_info_item">
          <span class="timerequest_info_label"> Name </span>

          <strong>
            {{ timeRequest?.name.toUpperCase() }}
          </strong>
        </div>

        <div class="timerequest_info_item">
          <span class="timerequest_info_label"> Status </span>

          <span
            class="timerequest_status"
            :class="getStatusClass(timeRequest?.status)"
          >
            {{ timeRequest?.status }}
          </span>
        </div>
      </div>

      <!-- ============================= -->
      <!-- REASON -->
      <!-- ============================= -->

      <div class="timerequest_reason">
        <span class="timerequest_info_label"> Reason </span>

        <p>
          {{ timeRequest?.reason || "No reason provided." }}
        </p>
      </div>

      <!-- ============================= -->
      <!-- ITEMS HEADER -->
      <!-- ============================= -->

      <div class="timerequest_items_section">
        <div class="timerequest_items_header">
          <div>
            <h3>Time Log Entries</h3>

            <p>Select pending entries or process them individually.</p>
          </div>

          <!-- SELECT ALL -->

          <label class="timerequest_select_all">
            <input
              type="checkbox"
              :checked="isAllSelected"
              :disabled="pendingItems.length === 0"
              @change="toggleSelectAll"
            />

            <span> Select All </span>
          </label>
        </div>

        <!-- ============================= -->
        <!-- ITEMS -->
        <!-- ============================= -->

        <div v-if="items.length > 0" class="timerequest_items">
          <div
            v-for="item in items"
            :key="item.id"
            class="timerequest_approval_item"
          >
            <!-- CHECKBOX -->

            <div class="timerequest_checkbox_wrapper">
              <input
                type="checkbox"
                :value="item.id"
                v-model="selectedItems"
                :disabled="item.status !== 'PENDING' || processing"
                class="timerequest_checkbox"
              />
            </div>

            <!-- ITEM CONTENT -->

            <div class="timerequest_item_content">
              <!-- Top -->

              <div class="timerequest_item_top">
                <div class="timerequest_item_source">
                  <strong>
                    {{ item.source_type }}
                  </strong>

                  <span
                    class="timerequest_item_status"
                    :class="getStatusClass(item.status)"
                  >
                    {{ item.status }}
                  </span>
                </div>
              </div>

              <!-- Details -->

              <div class="timerequest_item_details">
                <div class="timerequest_detail">
                  <span> Date </span>

                  <strong>
                    {{ item.datename }}
                  </strong>
                </div>

                <div class="timerequest_detail">
                  <span> Timestamp </span>

                  <strong>
                    {{ item.time }}
                  </strong>
                </div>

                <div v-if="item.dtrs_id" class="timerequest_detail">
                  <span> DTR </span>

                  <strong> #{{ item.dtrs_id }} </strong>
                </div>
              </div>
            </div>

            <!-- ============================= -->
            <!-- INDIVIDUAL ACTIONS -->
            <!-- ============================= -->

            <div class="timerequest_item_actions">
              <!-- PENDING -->

              <template v-if="item.status === 'PENDING'">
                <button
                  type="button"
                  class="timerequest_item_approve_button"
                  :disabled="processing || disable"
                  @click="approveSingle(item)"
                >
                  Approve
                </button>

                <button
                  type="button"
                  class="timerequest_item_reject_button"
                  :disabled="processing || disable"
                  @click="rejectSingle(item)"
                >
                  Reject
                </button>
              </template>

              <!-- APPROVED -->

              <span
                v-else-if="item.status === 'APPROVED'"
                class="timerequest_action_locked approved"
              >
                ✓ Approved
              </span>

              <!-- REJECTED -->

              <span
                v-else-if="item.status === 'REJECTED'"
                class="timerequest_action_locked rejected"
              >
                ✕ Rejected
              </span>
            </div>
          </div>
        </div>

        <!-- EMPTY -->

        <div v-else class="timerequest_empty">No time request items found.</div>
      </div>

      <!-- ============================= -->
      <!-- BULK ACTIONS -->
      <!-- ============================= -->

      <div v-if="selectedItems.length > 0" class="timerequest_bulk_actions">
        <div class="timerequest_selected_count">
          <strong>
            {{ selectedItems.length }}
          </strong>

          item(s) selected
        </div>

        <div class="timerequest_bulk_buttons">
          <button
            type="button"
            class="timerequest_bulk_reject_button"
            :disabled="processing || disable"
            @click="openRejectModal"
          >
            Reject Selected
          </button>

          <button
            type="button"
            class="timerequest_bulk_approve_button"
            :disabled="processing || disable"
            @click="approveSelected"
          >
            Approve Selected
          </button>
        </div>
      </div>

      <!-- ============================= -->
      <!-- FOOTER -->
      <!-- ============================= -->

      <div class="timerequest_modal_footer">
        <button
          type="button"
          class="timerequest_cancel_button"
          @click="closeModal"
          :disabled="processing"
        >
          Close
        </button>
      </div>

      <div v-if="showApproveConfirmation" class="timerequest_confirm_overlay">
        <div class="timerequest_confirm_modal">
          <div class="timerequest_confirm_header">
            <div class="timerequest_confirm_icon">✓</div>

            <div>
              <h3>Confirm Approval</h3>

              <p>
                Are you sure you want to approve
                <strong>{{ approvalItemCount }}</strong>
                item(s)?
              </p>
            </div>
          </div>

          <div class="timerequest_confirm_footer">
            <button
              type="button"
              class="timerequest_cancel_button"
              @click="closeApproveConfirmation"
              :disabled="processing"
            >
              No
            </button>

            <button
              type="button"
              class="timerequest_confirm_approve_button"
              @click="confirmApproval"
              :disabled="processing"
            >
              {{ processing ? "Approving..." : "Yes, Approve" }}
            </button>
          </div>
        </div>
      </div>

      <!-- ============================= -->
      <!-- REJECTION REASON MODAL -->
      <!-- ============================= -->

      <div v-if="showRejectReason" class="timerequest_reject_overlay">
        <div class="timerequest_reject_modal">
          <div class="timerequest_reject_header">
            <div>
              <h3>Reject Time Log</h3>

              <p>Please provide a reason for rejection.</p>
            </div>

            <button
              type="button"
              class="timerequest_modal_close"
              @click="closeRejectModal"
              :disabled="processing"
            >
              ×
            </button>
          </div>

          <div class="timerequest_reject_content">
            <div class="timerequest_reject_selected">
              You are rejecting

              <strong>
                {{ selectedItems.length }}
              </strong>

              item(s).
            </div>

            <label class="timerequest_label"> Rejection Reason </label>

            <textarea
              v-model="rejectionReason"
              class="timerequest_reject_textarea"
              rows="5"
              placeholder="Enter the reason for rejecting these time log entries..."
            ></textarea>

            <div v-if="rejectionError" class="timerequest_rejection_error">
              {{ rejectionError }}
            </div>
          </div>

          <div class="timerequest_reject_footer">
            <button
              type="button"
              class="timerequest_cancel_button"
              @click="closeRejectModal"
              :disabled="processing"
            >
              Cancel
            </button>

            <button
              type="button"
              class="timerequest_confirm_reject_button"
              :disabled="processing || !rejectionReason.trim()"
              @click="rejectSelected"
            >
              {{ processing ? "Rejecting..." : "Confirm Rejection" }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";
import { API_BASE_URL } from "@/config";
import { useAuthStore } from "@/store/auth";

export default {
  props: {
    visible: {
      type: Boolean,
      default: false,
    },

    timeRequest: {
      type: Object,
      default: null,
    },
  },

  data() {
    const authStore = useAuthStore();

    return {
      nameId: authStore.name_id,

      selectedItems: [],

      rejectionReason: "",

      showRejectReason: false,

      rejectionError: "",

      processing: false,

      showApproveConfirmation: false,

      approvalItems: [],
    };
  },

  computed: {
    approvalItemCount() {
      return this.approvalItems.length;
    },

    items() {
      return this.timeRequest?.items || [];
    },
    disable() {
      return this.timeRequest?.name_id == this.nameId;
    },

    pendingItems() {
      return this.items.filter((item) => item.status === "PENDING");
    },

    isAllSelected() {
      if (this.pendingItems.length === 0) {
        return false;
      }

      return this.pendingItems.every((item) =>
        this.selectedItems.includes(item.id),
      );
    },
  },

  watch: {
    visible(value) {
      if (value) {
        this.resetApproval();
      }
    },

    timeRequest() {
      this.resetApproval();
    },
  },

  methods: {
    /*
        |--------------------------------------------------------------------------
        | Reset
        |--------------------------------------------------------------------------
        */

    resetApproval() {
      this.selectedItems = [];

      this.rejectionReason = "";

      this.showRejectReason = false;

      this.rejectionError = "";

      this.processing = false;

      this.showApproveConfirmation = false;

      this.approvalItems = [];
    },

    /*
        |--------------------------------------------------------------------------
        | Status Class
        |--------------------------------------------------------------------------
        */

    getStatusClass(status) {
      if (!status) {
        return "";
      }

      return status.toLowerCase();
    },

    /*
        |--------------------------------------------------------------------------
        | Close
        |--------------------------------------------------------------------------
        */

    closeModal() {
      if (this.processing) {
        return;
      }

      this.$emit("close");
    },

    /*
        |--------------------------------------------------------------------------
        | Select All
        |--------------------------------------------------------------------------
        */

    toggleSelectAll(event) {
      if (event.target.checked) {
        this.selectedItems = this.pendingItems.map((item) => item.id);
      } else {
        this.selectedItems = [];
      }
    },
    closeApproveConfirmation() {
      if (this.processing) {
        return;
      }

      this.showApproveConfirmation = false;

      this.approvalItems = [];
    },

    confirmApproval() {
      if (this.approvalItems.length === 0 || this.processing) {
        return;
      }

      this.processing = true;

      const itemIds = this.approvalItems.map((item) => item.id);

      axios
        .post(
          `${API_BASE_URL}/time-requests/${this.timeRequest.id}/approve-items`,
          {
            item_ids: itemIds,
            approved_by: this.nameId,
          },
        )
        .then((response) => {
          this.showApproveConfirmation = false;

          this.approvalItems = [];

          this.selectedItems = [];

          this.$emit("updated", response.data);
        })
        .catch((error) => {
          console.error("Error approving items:", error);
        })
        .finally(() => {
          this.processing = false;
        });
    },

    /*
        |--------------------------------------------------------------------------
        | INDIVIDUAL APPROVE
        |--------------------------------------------------------------------------
        */

    approveSingle(item) {
      if (item.status !== "PENDING" || this.processing) {
        return;
      }

      this.approvalItems = [item];

      this.showApproveConfirmation = true;
    },

    /*
        |--------------------------------------------------------------------------
        | INDIVIDUAL REJECT
        |--------------------------------------------------------------------------
        */

    rejectSingle(item) {
      if (item.status !== "PENDING") {
        return;
      }

      this.selectedItems = [item.id];

      this.rejectionReason = "";

      this.rejectionError = "";

      this.showRejectReason = true;
    },

    /*
        |--------------------------------------------------------------------------
        | BULK APPROVE
        |--------------------------------------------------------------------------
        */

    approveSelected() {
      if (this.selectedItems.length === 0 || this.processing) {
        return;
      }

      this.approvalItems = this.items.filter(
        (item) =>
          this.selectedItems.includes(item.id) && item.status === "PENDING",
      );

      if (this.approvalItems.length === 0) {
        return;
      }

      this.showApproveConfirmation = true;
    },

    /*
        |--------------------------------------------------------------------------
        | OPEN REJECT MODAL
        |--------------------------------------------------------------------------
        */

    openRejectModal() {
      if (this.selectedItems.length === 0) {
        return;
      }

      this.rejectionReason = "";

      this.rejectionError = "";

      this.showRejectReason = true;
    },

    /*
        |--------------------------------------------------------------------------
        | CLOSE REJECT MODAL
        |--------------------------------------------------------------------------
        */

    closeRejectModal() {
      if (this.processing) {
        return;
      }

      this.showRejectReason = false;

      this.rejectionReason = "";

      this.rejectionError = "";
    },

    /*
        |--------------------------------------------------------------------------
        | BULK / SINGLE REJECT
        |--------------------------------------------------------------------------
        */

    rejectSelected() {
      if (this.selectedItems.length === 0) {
        return;
      }

      if (!this.rejectionReason.trim()) {
        this.rejectionError = "Please enter a rejection reason.";

        return;
      }

      this.processing = true;

      this.rejectionError = "";

      axios
        .post(
          `${API_BASE_URL}/time-requests/${this.timeRequest.id}/reject-items`,
          {
            item_ids: this.selectedItems,

            rejection_reason: this.rejectionReason.trim(),
            rejected_by: this.nameId,
          },
        )
        .then((response) => {
          this.showRejectReason = false;

          this.$emit("updated", response.data);
        })
        .catch((error) => {
          console.error("Error rejecting items:", error);

          if (
            error.response &&
            error.response.data &&
            error.response.data.errors
          ) {
            const errors = error.response.data.errors;

            if (errors.rejection_reason) {
              this.rejectionError = errors.rejection_reason[0];
            }
          } else {
            this.rejectionError = "Unable to reject the selected items.";
          }
        })
        .finally(() => {
          this.processing = false;
        });
    },
  },
};
</script>

<style scoped>
.timerequest_modal_overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;

  display: flex;
  align-items: center;
  justify-content: center;

  padding: 20px;

  background: rgba(15, 23, 42, 0.68);
}

.timerequest_approval_modal {
  position: relative;

  width: 100%;
  max-width: 950px;
  max-height: 90vh;

  overflow-y: auto;

  background: #ffffff;

  border-radius: 18px;

  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.25);
}

/* ========================================= */
/* HEADER */
/* ========================================= */

.timerequest_modal_header {
  display: flex;

  justify-content: space-between;
  align-items: flex-start;

  padding: 26px 30px;

  border-bottom: 1px solid #e5e7eb;
}

.timerequest_modal_title {
  margin: 0;

  font-size: 23px;
  font-weight: 700;

  color: #111827;
}

.timerequest_modal_subtitle {
  margin: 6px 0 0;

  color: #6b7280;

  font-size: 14px;
}

.timerequest_modal_close {
  width: 36px;
  height: 36px;

  border: 0;
  border-radius: 50%;

  background: #f3f4f6;

  color: #374151;

  font-size: 24px;

  line-height: 1;

  cursor: pointer;
}

.timerequest_modal_close:hover {
  background: #e5e7eb;
}

/* ========================================= */
/* REQUEST INFO */
/* ========================================= */

.timerequest_request_info {
  display: grid;

  grid-template-columns: repeat(3, 1fr);

  gap: 18px;

  padding: 20px 30px;

  background: #f8fafc;
}

.timerequest_info_item {
  display: flex;

  flex-direction: column;

  gap: 5px;
}

.timerequest_info_label {
  color: #6b7280;

  font-size: 11px;

  font-weight: 700;

  text-transform: uppercase;

  letter-spacing: 0.04em;
}

/* ========================================= */
/* STATUS */
/* ========================================= */

.timerequest_status,
.timerequest_item_status {
  display: inline-flex;

  width: fit-content;

  padding: 5px 10px;

  border-radius: 20px;

  font-size: 11px;

  font-weight: 700;
}

.pending {
  background: #fef3c7;
  color: #92400e;
}

.approved {
  background: #dcfce7;
  color: #166534;
}

.rejected {
  background: #fee2e2;
  color: #991b1b;
}

.partially_approved {
  background: #dbeafe;
  color: #1e40af;
}

/* ========================================= */
/* REASON */
/* ========================================= */

.timerequest_reason {
  margin: 20px 30px;

  padding: 16px;

  border: 1px solid #e5e7eb;

  border-radius: 10px;

  background: #fafafa;
}

.timerequest_reason p {
  margin: 7px 0 0;

  color: #374151;

  font-size: 14px;

  line-height: 1.5;
}

/* ========================================= */
/* ITEMS */
/* ========================================= */

.timerequest_items_section {
  padding: 0 30px 20px;
}

.timerequest_items_header {
  display: flex;

  justify-content: space-between;

  align-items: center;

  margin-bottom: 15px;
}

.timerequest_items_header h3 {
  margin: 0;

  font-size: 18px;

  color: #111827;
}

.timerequest_items_header p {
  margin: 4px 0 0;

  color: #6b7280;

  font-size: 13px;
}

.timerequest_select_all {
  display: flex;

  align-items: center;

  gap: 8px;

  cursor: pointer;

  font-size: 13px;

  font-weight: 600;

  color: #374151;
}

.timerequest_select_all input {
  width: 17px;
  height: 17px;

  cursor: pointer;
}

/* ========================================= */
/* ITEM */
/* ========================================= */

.timerequest_approval_item {
  display: flex;

  align-items: center;

  gap: 15px;

  padding: 18px;

  margin-bottom: 10px;

  border: 1px solid #e5e7eb;

  border-radius: 12px;

  transition: 0.2s;
}

.timerequest_approval_item:hover {
  border-color: #bfdbfe;

  background: #f8fbff;
}

.timerequest_checkbox_wrapper {
  flex-shrink: 0;
}

.timerequest_checkbox {
  width: 18px;
  height: 18px;

  cursor: pointer;
}

.timerequest_checkbox:disabled {
  cursor: not-allowed;

  opacity: 0.45;
}

.timerequest_item_content {
  flex: 1;

  min-width: 0;
}

.timerequest_item_top {
  margin-bottom: 12px;
}

.timerequest_item_source {
  display: flex;

  align-items: center;

  gap: 10px;
}

.timerequest_item_source strong {
  color: #111827;

  font-size: 14px;
}
.timerequest_confirm_overlay {
  position: absolute;

  inset: 0;

  z-index: 30;

  display: flex;

  align-items: center;

  justify-content: center;

  padding: 20px;

  border-radius: 18px;

  background: rgba(15, 23, 42, 0.55);
}

.timerequest_confirm_modal {
  width: 100%;

  max-width: 420px;

  background: #ffffff;

  border-radius: 14px;

  box-shadow: 0 25px 60px rgba(0, 0, 0, 0.25);
}

.timerequest_confirm_header {
  display: flex;

  align-items: flex-start;

  gap: 14px;

  padding: 24px;

  border-bottom: 1px solid #e5e7eb;
}

.timerequest_confirm_icon {
  display: flex;

  align-items: center;

  justify-content: center;

  flex-shrink: 0;

  width: 42px;
  height: 42px;

  border-radius: 50%;

  background: #dcfce7;

  color: #16a34a;

  font-size: 22px;

  font-weight: 700;
}

.timerequest_confirm_header h3 {
  margin: 0;

  color: #111827;

  font-size: 18px;

  font-weight: 700;
}

.timerequest_confirm_header p {
  margin: 7px 0 0;

  color: #6b7280;

  font-size: 13px;

  line-height: 1.5;
}

.timerequest_confirm_footer {
  display: flex;

  justify-content: flex-end;

  gap: 8px;

  padding: 18px 24px;
}

.timerequest_confirm_approve_button {
  padding: 10px 18px;

  border: 0;

  border-radius: 8px;

  background: #16a34a;

  color: white;

  font-weight: 600;

  cursor: pointer;
}

.timerequest_confirm_approve_button:hover {
  background: #15803d;
}

.timerequest_confirm_approve_button:disabled {
  opacity: 0.5;

  cursor: not-allowed;
}

/* ========================================= */
/* DETAILS */
/* ========================================= */

.timerequest_item_details {
  display: flex;

  gap: 35px;

  flex-wrap: wrap;
}

.timerequest_detail {
  display: flex;

  flex-direction: column;

  gap: 4px;
}

.timerequest_detail span {
  color: #9ca3af;

  font-size: 10px;

  font-weight: 700;

  text-transform: uppercase;
}

.timerequest_detail strong {
  color: #374151;

  font-size: 13px;
}

/* ========================================= */
/* ITEM ACTIONS */
/* ========================================= */

.timerequest_item_actions {
  display: flex;

  align-items: center;

  gap: 7px;

  flex-shrink: 0;
}

.timerequest_item_approve_button,
.timerequest_item_reject_button {
  padding: 8px 12px;

  border-radius: 7px;

  font-size: 12px;

  font-weight: 600;

  cursor: pointer;
}

.timerequest_item_approve_button {
  border: 1px solid #16a34a;

  background: #f0fdf4;

  color: #15803d;
}

.timerequest_item_approve_button:hover {
  background: #16a34a;

  color: white;
}

.timerequest_item_reject_button {
  border: 1px solid #dc2626;

  background: #fef2f2;

  color: #dc2626;
}

.timerequest_item_reject_button:hover {
  background: #dc2626;

  color: white;
}

.timerequest_item_approve_button:disabled,
.timerequest_item_reject_button:disabled {
  opacity: 0.5;

  cursor: not-allowed;
}

/* ========================================= */
/* LOCKED ACTION */
/* ========================================= */

.timerequest_action_locked {
  padding: 8px 11px;

  border-radius: 7px;

  font-size: 12px;

  font-weight: 700;
}

.timerequest_action_locked.approved {
  background: #dcfce7;

  color: #166534;
}

.timerequest_action_locked.rejected {
  background: #fee2e2;

  color: #991b1b;
}

/* ========================================= */
/* BULK ACTIONS */
/* ========================================= */

.timerequest_bulk_actions {
  display: flex;

  justify-content: space-between;

  align-items: center;

  margin: 0 30px 15px;

  padding: 14px 16px;

  border-radius: 10px;

  background: #eff6ff;

  border: 1px solid #bfdbfe;
}

.timerequest_selected_count {
  color: #1e40af;

  font-size: 13px;
}

.timerequest_bulk_buttons {
  display: flex;

  gap: 8px;
}

.timerequest_bulk_approve_button,
.timerequest_bulk_reject_button {
  padding: 9px 14px;

  border-radius: 7px;

  font-size: 12px;

  font-weight: 600;

  cursor: pointer;
}

.timerequest_bulk_approve_button {
  border: 0;

  background: #16a34a;

  color: white;
}

.timerequest_bulk_reject_button {
  border: 0;

  background: #dc2626;

  color: white;
}

.timerequest_bulk_approve_button:hover {
  background: #15803d;
}

.timerequest_bulk_reject_button:hover {
  background: #b91c1c;
}

.timerequest_bulk_approve_button:disabled,
.timerequest_bulk_reject_button:disabled {
  opacity: 0.5;

  cursor: not-allowed;
}

/* ========================================= */
/* FOOTER */
/* ========================================= */

.timerequest_modal_footer {
  display: flex;

  justify-content: flex-end;

  padding: 18px 30px;

  border-top: 1px solid #e5e7eb;
}

.timerequest_cancel_button {
  padding: 10px 18px;

  border: 1px solid #d1d5db;

  border-radius: 8px;

  background: white;

  color: #374151;

  font-weight: 600;

  cursor: pointer;
}

.timerequest_cancel_button:hover {
  background: #f3f4f6;
}

/* ========================================= */
/* EMPTY */
/* ========================================= */

.timerequest_empty {
  padding: 40px;

  text-align: center;

  color: #9ca3af;

  border: 1px dashed #d1d5db;

  border-radius: 10px;
}

/* ========================================= */
/* REJECTION MODAL */
/* ========================================= */

.timerequest_reject_overlay {
  position: absolute;

  inset: 0;

  z-index: 20;

  display: flex;

  align-items: center;

  justify-content: center;

  padding: 20px;

  border-radius: 18px;

  background: rgba(15, 23, 42, 0.55);
}

.timerequest_reject_modal {
  width: 100%;

  max-width: 500px;

  background: white;

  border-radius: 14px;

  box-shadow: 0 25px 60px rgba(0, 0, 0, 0.25);
}

.timerequest_reject_header {
  display: flex;

  justify-content: space-between;

  align-items: flex-start;

  padding: 20px;

  border-bottom: 1px solid #e5e7eb;
}

.timerequest_reject_header h3 {
  margin: 0;

  color: #111827;

  font-size: 18px;
}

.timerequest_reject_header p {
  margin: 5px 0 0;

  color: #6b7280;

  font-size: 13px;
}

.timerequest_reject_content {
  padding: 20px;
}

.timerequest_reject_selected {
  margin-bottom: 18px;

  padding: 12px;

  border-radius: 8px;

  background: #fef2f2;

  color: #991b1b;

  font-size: 13px;
}

.timerequest_label {
  display: block;

  margin-bottom: 7px;

  color: #374151;

  font-size: 13px;

  font-weight: 600;
}

.timerequest_reject_textarea {
  width: 100%;

  box-sizing: border-box;

  padding: 12px;

  border: 1px solid #d1d5db;

  border-radius: 8px;

  resize: vertical;

  font-family: inherit;

  font-size: 14px;
}

.timerequest_reject_textarea:focus {
  outline: none;

  border-color: #dc2626;

  box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.1);
}

.timerequest_rejection_error {
  margin-top: 7px;

  color: #dc2626;

  font-size: 12px;
}

.timerequest_reject_footer {
  display: flex;

  justify-content: flex-end;

  gap: 8px;

  padding: 18px 20px;

  border-top: 1px solid #e5e7eb;
}

.timerequest_confirm_reject_button {
  padding: 10px 18px;

  border: 0;

  border-radius: 8px;

  background: #dc2626;

  color: white;

  font-weight: 600;

  cursor: pointer;
}

.timerequest_confirm_reject_button:hover {
  background: #b91c1c;
}

.timerequest_confirm_reject_button:disabled {
  opacity: 0.5;

  cursor: not-allowed;
}

/* ========================================= */
/* RESPONSIVE */
/* ========================================= */

@media (max-width: 750px) {
  .timerequest_request_info {
    grid-template-columns: 1fr;
  }

  .timerequest_items_header {
    align-items: flex-start;

    flex-direction: column;

    gap: 12px;
  }

  .timerequest_approval_item {
    align-items: flex-start;

    flex-wrap: wrap;
  }

  .timerequest_item_content {
    width: calc(100% - 50px);
  }

  .timerequest_item_actions {
    width: 100%;

    margin-left: 33px;
  }

  .timerequest_bulk_actions {
    align-items: flex-start;

    flex-direction: column;

    gap: 12px;
  }

  .timerequest_bulk_buttons {
    width: 100%;
  }

  .timerequest_bulk_buttons button {
    flex: 1;
  }
}
</style>
