<template>
  <div class="timerequest_modal_overlay">
    <div class="timerequest_modal">
      <!-- Header -->
      <div class="timerequest_modal_header">
        <div>
          <h2 class="timerequest_modal_title">Create Time Request</h2>

          <p class="timerequest_modal_subtitle">
            Request a correction for your attendance or DTR time logs.
          </p>
        </div>

        <button
          type="button"
          class="timerequest_close_button"
          @click="closeModal"
        >
          ×
        </button>
      </div>

      <!-- Body -->
      <div class="timerequest_modal_body">
        <!-- Reason -->
        <div class="timerequest_section">
          <div class="timerequest_section_header">
            <div class="timerequest_section_icon">?</div>

            <div>
              <h3>Request Information</h3>

              <p>Tell us why you need this time log correction.</p>
            </div>
          </div>

          <div class="timerequest_form_group">
            <label class="timerequest_label"> Reason </label>

            <textarea
              v-model="form.reason"
              class="timerequest_textarea"
              rows="3"
              placeholder="Example: I forgot to time in when I arrived at work."
            ></textarea>

            <div v-if="errors.reason" class="timerequest_error">
              {{ errors.reason }}
            </div>
          </div>
        </div>

        <!-- Time Log Entries -->
        <div class="timerequest_section">
          <div class="timerequest_items_header">
            <div class="timerequest_section_header">
              <div class="timerequest_section_icon">⏱</div>

              <div>
                <h3>Time Log Entries</h3>

                <p>Add the attendance or DTR entries that need correction.</p>
              </div>
            </div>

            <button
              type="button"
              class="timerequest_add_button"
              @click="addItem"
            >
              <span>+</span>
              Add Entry
            </button>
          </div>

          <!-- Entries -->
          <div
            v-for="(item, index) in form.items"
            :key="item.key"
            class="timerequest_item"
          >
            <!-- Entry Header -->
            <div class="timerequest_item_header">
              <div class="timerequest_entry_number">
                {{ index + 1 }}
              </div>

              <div class="timerequest_entry_title">
                <strong> Time Log Entry {{ index + 1 }} </strong>

                <span>
                  {{
                    item.source_type === "DTR"
                      ? "DTR Record"
                      : "Attendance Record"
                  }}
                </span>
              </div>

              <button
                v-if="form.items.length > 1"
                type="button"
                class="timerequest_remove_button"
                @click="removeItem(index)"
              >
                Remove
              </button>
            </div>

            <!-- Source Type -->
            <div class="timerequest_form_group">
              <label class="timerequest_label"> Time Log Source </label>

              <div class="timerequest_source_options">
                <label
                  class="timerequest_source_option"
                  :class="{
                    active: item.source_type === 'ATTENDANCE',
                  }"
                >
                  <input
                    type="radio"
                    :name="'source_type_' + index"
                    value="ATTENDANCE"
                    v-model="item.source_type"
                  />

                  <div>
                    <strong> Attendance </strong>

                    <small> Use an attendance time log </small>
                  </div>
                </label>

                <label
                  class="timerequest_source_option"
                  :class="{
                    active: item.source_type === 'DTR',
                  }"
                >
                  <input
                    type="radio"
                    :name="'source_type_' + index"
                    value="DTR"
                    v-model="item.source_type"
                  />

                  <div>
                    <strong> DTR </strong>

                    <small> Use an existing DTR </small>
                  </div>
                </label>
              </div>
            </div>

            <!-- DTR -->
            <div
              v-if="item.source_type === 'DTR'"
              class="timerequest_form_group"
            >
              <label class="timerequest_label"> Select DTR </label>

              <select v-model="item.dtrs_id" class="timerequest_select">
                <option value="">Select DTR period</option>

                <option v-for="dtr in dtrs" :key="dtr.id" :value="dtr.id">
                  {{ formatDtrDate(dtr.start_date) }}
                  -
                  {{ formatDtrDate(dtr.end_date) }}
                </option>
              </select>
            </div>

            <!-- Date + Timestamp -->
            <div class="timerequest_two_columns">
              <div class="timerequest_form_group">
                <label class="timerequest_label"> Date </label>

                <input
                  type="date"
                  v-model="item.date"
                  class="timerequest_input"
                />
              </div>

              <div class="timerequest_form_group">
                <label class="timerequest_label"> Timestamp </label>

                <input
                  type="time"
                  v-model="item.timestamp"
                  class="timerequest_input"
                />
              </div>
            </div>
          </div>

          <!-- Empty -->
          <div v-if="form.items.length === 0" class="timerequest_empty">
            <div class="timerequest_empty_icon">⏱</div>

            <strong> No time log entries </strong>

            <span> Click "Add Entry" to add one. </span>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="timerequest_modal_footer">
        <button
          type="button"
          class="timerequest_cancel_button"
          @click="closeModal"
          :disabled="processing"
        >
          Cancel
        </button>

        <button
          type="button"
          class="timerequest_submit_button"
          @click="submitRequest"
          :disabled="processing"
        >
          <span v-if="processing"> Submitting... </span>

          <span v-else> Submit Request </span>
        </button>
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
    dtrs: {
      type: Array,
      default: function () {
        return [];
      },
    },
  },

  data() {
    const authStore = useAuthStore();
    return {
      nameId: authStore.name_id,
      dtrs: [],
      form: {
        name_id: authStore.name_id,
        reason: "",

        items: [this.createItem()],
      },

      errors: {},

      processing: false,
    };
  },

  mounted() {
    this.loadDtrs();
  },

  methods: {
    loadDtrs() {
      axios
        .get(`${API_BASE_URL}/dtrlog/filter/100/0`, {
          params: {
            name_id: this.nameId,
          },
        })
        .then((response) => {
          this.dtrs = response.data;
        })
        .catch((error) => {
          console.error("Error loading DTRs:", error);
        });
    },
    formatDtrDate(date) {
      if (!date) {
        return "";
      }

      return new Date(date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    },

    createItem() {
      return {
        key: Date.now() + Math.random(),

        source_type: "ATTENDANCE",

        dtrs_id: null,

        date: "",

        timestamp: "",
      };
    },

    addItem() {
      this.form.items.push(this.createItem());
    },

    removeItem(index) {
      this.form.items.splice(index, 1);
    },

    closeModal() {
      if (this.processing) {
        return;
      }

      this.$emit("close");
    },

    submitRequest() {
      this.processing = true;

      this.errors = {};

      const payload = {
    ...this.form,

    items: this.form.items.map((item) => ({
      ...item,
      timestamp: `${item.date} ${item.timestamp}:00`,
    })),
  };

  axios
    .post(`${API_BASE_URL}/time-requests`, payload)
        .then((response) => {
          console.log("Time request created:", response.data);

          this.$emit("saved");
        })
        .catch((error) => {
          console.error("Error creating time request:", error);

          if (error.response && error.response.status === 422) {
            this.errors = error.response.data.errors || {};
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

  padding: 25px;

  background: rgba(15, 23, 42, 0.6);

  backdrop-filter: blur(5px);
}

/*
|--------------------------------------------------------------------------
| Modal
|--------------------------------------------------------------------------
*/

.timerequest_modal {
  width: 100%;
  max-width: 900px;

  max-height: 92vh;

  display: flex;
  flex-direction: column;

  background: #ffffff;

  border-radius: 18px;

  box-shadow:
    0 25px 60px rgba(15, 23, 42, 0.25),
    0 8px 20px rgba(15, 23, 42, 0.1);

  overflow: hidden;

  animation: timerequest_modal_in 0.2s ease-out;
}

@keyframes timerequest_modal_in {
  from {
    opacity: 0;
    transform: translateY(15px) scale(0.98);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/*
|--------------------------------------------------------------------------
| Header
|--------------------------------------------------------------------------
*/

.timerequest_modal_header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;

  padding: 25px 30px;

  border-bottom: 1px solid #eef0f3;

  background: #ffffff;
}

.timerequest_modal_title {
  margin: 0;

  font-size: 22px;
  font-weight: 700;

  color: #172033;
}

.timerequest_modal_subtitle {
  margin: 6px 0 0;

  font-size: 13px;

  color: #7b8494;
}

.timerequest_close_button {
  width: 36px;
  height: 36px;

  display: flex;
  align-items: center;
  justify-content: center;

  border: none;
  border-radius: 9px;

  background: #f4f5f7;

  color: #64748b;

  font-size: 24px;
  line-height: 1;

  cursor: pointer;

  transition:
    background 0.15s,
    color 0.15s;
}

.timerequest_close_button:hover {
  background: #fee2e2;
  color: #dc2626;
}

/*
|--------------------------------------------------------------------------
| Body
|--------------------------------------------------------------------------
*/

.timerequest_modal_body {
  padding: 25px 30px;

  overflow-y: auto;

  background: #f8fafc;
}

/*
|--------------------------------------------------------------------------
| Sections
|--------------------------------------------------------------------------
*/

.timerequest_section {
  margin-bottom: 20px;

  padding: 22px;

  background: #ffffff;

  border: 1px solid #e8ebef;

  border-radius: 14px;
}

.timerequest_section:last-child {
  margin-bottom: 0;
}

.timerequest_section_header {
  display: flex;
  align-items: flex-start;

  gap: 12px;

  margin-bottom: 20px;
}

.timerequest_section_header h3 {
  margin: 0;

  font-size: 16px;
  font-weight: 700;

  color: #1e293b;
}

.timerequest_section_header p {
  margin: 4px 0 0;

  font-size: 12px;

  color: #8490a0;
}

.timerequest_section_icon {
  width: 34px;
  height: 34px;

  flex-shrink: 0;

  display: flex;
  align-items: center;
  justify-content: center;

  border-radius: 9px;

  background: #eff6ff;

  color: #2563eb;

  font-size: 15px;
  font-weight: 700;
}

/*
|--------------------------------------------------------------------------
| Form
|--------------------------------------------------------------------------
*/

.timerequest_form_group {
  margin-bottom: 16px;
}

.timerequest_form_group:last-child {
  margin-bottom: 0;
}

.timerequest_label {
  display: block;

  margin-bottom: 7px;

  font-size: 12px;
  font-weight: 700;

  color: #475569;
}

.timerequest_input,
.timerequest_select,
.timerequest_textarea {
  width: 100%;

  box-sizing: border-box;

  padding: 11px 13px;

  border: 1px solid #d9dee7;

  border-radius: 9px;

  outline: none;

  background: #ffffff;

  color: #1e293b;

  font-family: inherit;

  font-size: 13px;

  transition:
    border-color 0.15s,
    box-shadow 0.15s;
}

.timerequest_input:focus,
.timerequest_select:focus,
.timerequest_textarea:focus {
  border-color: #3b82f6;

  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.timerequest_textarea {
  resize: vertical;

  min-height: 90px;
}

/*
|--------------------------------------------------------------------------
| Source options
|--------------------------------------------------------------------------
*/

.timerequest_source_options {
  display: grid;

  grid-template-columns: repeat(2, 1fr);

  gap: 10px;
}

.timerequest_source_option {
  display: flex;

  align-items: center;

  gap: 10px;

  padding: 13px;

  border: 1px solid #e1e5eb;

  border-radius: 10px;

  cursor: pointer;

  background: #ffffff;

  transition:
    border-color 0.15s,
    background 0.15s;
}

.timerequest_source_option:hover {
  border-color: #93c5fd;

  background: #f8fbff;
}

.timerequest_source_option.active {
  border-color: #3b82f6;

  background: #eff6ff;
}

.timerequest_source_option input {
  accent-color: #2563eb;
}

.timerequest_source_option strong {
  display: block;

  font-size: 13px;

  color: #334155;
}

.timerequest_source_option small {
  display: block;

  margin-top: 2px;

  font-size: 11px;

  color: #8a94a4;
}

/*
|--------------------------------------------------------------------------
| Items
|--------------------------------------------------------------------------
*/

.timerequest_items_header {
  display: flex;

  align-items: center;

  justify-content: space-between;

  gap: 15px;

  margin-bottom: 18px;
}

.timerequest_items_header .timerequest_section_header {
  margin-bottom: 0;
}

.timerequest_add_button {
  display: flex;

  align-items: center;

  gap: 6px;

  padding: 9px 13px;

  border: none;

  border-radius: 8px;

  background: #2563eb;

  color: #ffffff;

  font-size: 12px;

  font-weight: 600;

  cursor: pointer;

  white-space: nowrap;

  transition:
    background 0.15s,
    transform 0.15s;
}

.timerequest_add_button:hover {
  background: #1d4ed8;

  transform: translateY(-1px);
}

.timerequest_add_button span {
  font-size: 17px;

  line-height: 12px;
}

.timerequest_item {
  padding: 18px;

  margin-bottom: 12px;

  border: 1px solid #e5e9ef;

  border-radius: 12px;

  background: #fafbfc;
}

.timerequest_item:last-child {
  margin-bottom: 0;
}

.timerequest_item_header {
  display: flex;

  align-items: center;

  gap: 10px;

  margin-bottom: 18px;
}

.timerequest_entry_number {
  width: 30px;
  height: 30px;

  display: flex;

  align-items: center;
  justify-content: center;

  border-radius: 8px;

  background: #e0ecff;

  color: #2563eb;

  font-size: 12px;

  font-weight: 700;
}

.timerequest_entry_title {
  flex: 1;
}

.timerequest_entry_title strong {
  display: block;

  font-size: 13px;

  color: #334155;
}

.timerequest_entry_title span {
  display: block;

  margin-top: 2px;

  font-size: 11px;

  color: #94a3b8;
}

.timerequest_remove_button {
  border: none;

  background: transparent;

  color: #ef4444;

  font-size: 12px;

  cursor: pointer;
}

.timerequest_remove_button:hover {
  color: #b91c1c;
}

/*
|--------------------------------------------------------------------------
| Two columns
|--------------------------------------------------------------------------
*/

.timerequest_two_columns {
  display: grid;

  grid-template-columns: repeat(2, 1fr);

  gap: 15px;
}

/*
|--------------------------------------------------------------------------
| Empty
|--------------------------------------------------------------------------
*/

.timerequest_empty {
  display: flex;

  flex-direction: column;

  align-items: center;

  justify-content: center;

  gap: 5px;

  padding: 35px;

  border: 1px dashed #cbd5e1;

  border-radius: 10px;

  color: #64748b;

  text-align: center;
}

.timerequest_empty_icon {
  font-size: 25px;

  margin-bottom: 5px;
}

.timerequest_empty span {
  font-size: 12px;

  color: #94a3b8;
}

/*
|--------------------------------------------------------------------------
| Error
|--------------------------------------------------------------------------
*/

.timerequest_error {
  margin-top: 5px;

  color: #dc2626;

  font-size: 11px;
}

/*
|--------------------------------------------------------------------------
| Footer
|--------------------------------------------------------------------------
*/

.timerequest_modal_footer {
  display: flex;

  align-items: center;

  justify-content: flex-end;

  gap: 10px;

  padding: 18px 30px;

  border-top: 1px solid #eef0f3;

  background: #ffffff;
}

.timerequest_cancel_button,
.timerequest_submit_button {
  padding: 10px 18px;

  border-radius: 8px;

  font-family: inherit;

  font-size: 13px;

  font-weight: 600;

  cursor: pointer;

  transition:
    background 0.15s,
    transform 0.15s;
}

.timerequest_cancel_button {
  border: 1px solid #dce1e8;

  background: #ffffff;

  color: #64748b;
}

.timerequest_cancel_button:hover {
  background: #f8fafc;
}

.timerequest_submit_button {
  border: none;

  background: #2563eb;

  color: #ffffff;

  box-shadow: 0 3px 8px rgba(37, 99, 235, 0.2);
}

.timerequest_submit_button:hover {
  background: #1d4ed8;

  transform: translateY(-1px);
}

.timerequest_cancel_button:disabled,
.timerequest_submit_button:disabled {
  opacity: 0.5;

  cursor: not-allowed;

  transform: none;
}

/*
|--------------------------------------------------------------------------
| Responsive
|--------------------------------------------------------------------------
*/

@media (max-width: 700px) {
  .timerequest_modal_overlay {
    padding: 10px;
  }

  .timerequest_modal {
    max-height: 96vh;

    border-radius: 14px;
  }

  .timerequest_modal_header,
  .timerequest_modal_footer {
    padding-left: 18px;

    padding-right: 18px;
  }

  .timerequest_modal_body {
    padding: 15px;
  }

  .timerequest_section {
    padding: 16px;
  }

  .timerequest_source_options,
  .timerequest_two_columns {
    grid-template-columns: 1fr;
  }

  .timerequest_items_header {
    align-items: flex-start;

    flex-direction: column;
  }
}
</style>
