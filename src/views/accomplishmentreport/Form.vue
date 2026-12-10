<template>
  <div class="accomplishment-report">
    <!-- Header -->
    <div class="accomplishment-report-header">
      <div>
        <div class="accomplishment-report-title">
          {{ isEditMode ? "Edit Accomplishment Report" : "Accomplishments" }}
        </div>

        <div class="accomplishment-report-subtitle">
          {{
            isEditMode
              ? "Update and arrange your accomplishment entries."
              : "Add and arrange your accomplishment entries."
          }}
        </div>
      </div>

      <button
        type="button"
        class="accomplishment-report-close"
        @click="$emit('cancel')"
      >
        ×
      </button>
    </div>

    <!-- Period -->
    <div class="accomplishment-report-period">
      <div class="accomplishment-report-period-field">
        <label>Period Start</label>

        <input v-model="periodStart" type="date" />
      </div>

      <div class="accomplishment-report-period-field">
        <label>Period End</label>

        <input v-model="periodEnd" type="date" />
      </div>
    </div>

    <div class="accomplishment-report-hint">
      Press <strong>Enter</strong> to add an accomplishment
    </div>

    <!-- Input -->
    <div class="accomplishment-report-form">
      <div class="accomplishment-report-input-wrap">
        <input
          ref="accomplishmentInput"
          v-model="newAccomplishment"
          type="text"
          placeholder="Type an accomplishment..."
          @keyup.enter="addAccomplishment"
        />

        <button
          type="button"
          class="accomplishment-report-add"
          :disabled="!newAccomplishment.trim()"
          @click="addAccomplishment"
        >
          Add
        </button>
      </div>
    </div>

    <!-- Suggestions -->
    <div
      v-if="filteredSuggestions.length"
      class="accomplishment-report-suggestions"
    >
      <button
        type="button"
        class="accomplishment-report-suggestions-toggle"
        @click="showSuggestions = !showSuggestions"
      >
        <span>
          Suggestions
          <small>({{ filteredSuggestions.length }})</small>
        </span>

        <span>
          {{ showSuggestions ? "Hide" : "Show" }}
        </span>
      </button>

      <transition name="accomplishment-report-suggestions-slide">
        <div
          v-if="showSuggestions"
          class="accomplishment-report-suggestions-list"
        >
          <button
            v-for="suggestion in filteredSuggestions"
            :key="suggestion.id"
            type="button"
            class="accomplishment-report-suggestion"
            @click="addSuggestion(suggestion)"
          >
            <span class="accomplishment-report-suggestion-text">
              {{ suggestion.text }}
            </span>

            <span class="accomplishment-report-suggestion-usage">
              {{ suggestion.usage_count }}×
            </span>

            <span class="accomplishment-report-suggestion-add"> + </span>
          </button>
        </div>
      </transition>
    </div>

    <!-- Body -->
    <div class="accomplishment-report-body">
      <!-- List -->
      <div v-if="accomplishments.length" class="accomplishment-report-list">
        <div
          v-for="(item, index) in accomplishments"
          :key="item.id"
          class="accomplishment-report-item"
          :class="{
            'accomplishment-report-item-dragging': draggedIndex === index,
          }"
          @pointerdown="startPointerDrag($event, index)"
        >
          <div
            class="accomplishment-report-drag-handle"
            title="Drag to reorder"
          >
            ⋮⋮
          </div>

          <div class="accomplishment-report-number">
            {{ getLetter(index) }}.
          </div>

          <!-- Normal -->
          <template v-if="editingId !== item.id">
            <div class="accomplishment-report-item-text">
              {{ item.text }}
            </div>

            <div class="accomplishment-report-item-actions">
              <button
                type="button"
                class="accomplishment-report-action"
                @click="editAccomplishment(item)"
              >
                Edit
              </button>

              <button
                type="button"
                class="accomplishment-report-action accomplishment-report-action-danger"
                @click="removeAccomplishment(index)"
              >
                Remove
              </button>
            </div>
          </template>

          <!-- Edit -->
          <template v-else>
            <div class="accomplishment-report-edit-wrap">
              <input
                ref="editInput"
                v-model="editingText"
                type="text"
                class="accomplishment-report-edit-input"
                @keyup.enter="saveEdit(item)"
                @keyup.esc="cancelEdit"
              />

              <div class="accomplishment-report-edit-actions">
                <button
                  type="button"
                  class="accomplishment-report-save"
                  @click="saveEdit(item)"
                >
                  Save
                </button>

                <button
                  type="button"
                  class="accomplishment-report-cancel"
                  @click="cancelEdit"
                >
                  Cancel
                </button>
              </div>
            </div>
          </template>
        </div>
      </div>

      <!-- Empty -->
      <div v-else class="accomplishment-report-empty">
        <div class="accomplishment-report-empty-icon">✓</div>

        <div class="accomplishment-report-empty-title">
          No accomplishments yet
        </div>

        <div class="accomplishment-report-empty-text">
          Start by adding your first accomplishment above.
        </div>
      </div>
    </div>

    <!-- Footer -->
    <div class="accomplishment-report-footer">
      <div class="accomplishment-report-count">
        <strong>{{ accomplishments.length }}</strong>

        {{
          accomplishments.length === 1 ? "accomplishment" : "accomplishments"
        }}
      </div>

      <div class="accomplishment-report-footer-actions">
        <button
          type="button"
          class="accomplishment-report-cancel-modal"
          @click="$emit('cancel')"
        >
          Cancel
        </button>

        <button
          type="button"
          class="accomplishment-report-done"
          :disabled="
            !accomplishments.length || !periodStart || !periodEnd || saving
          "
          @click="saveAccomplishments"
        >
          {{
            saving
              ? "Saving..."
              : isEditMode
                ? "Update Report"
                : "Save Report"
          }}
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";
import { useAuthStore } from "../../store/auth";
import { API_BASE_URL } from "@/config";

export default {
  name: "AccomplishmentForm",

  emits: ["saved", "cancel"],

  props: {
    // null = create
    // report ID = update
    reportId: {
      type: [Number, String],
      default: null,
    },
  },

  data() {
    const authStore = useAuthStore();

    return {
      periodStart: "",
      periodEnd: "",

      nameId: authStore.name_id,
      signature: authStore.signature,

      newAccomplishment: "",

      accomplishments: [],

      suggestions: [],
      showSuggestions: false,

      editingId: null,
      editingText: "",

      nextId: 1,

      saving: false,
      loadingReport: false,

      draggedIndex: null,
      dragging: false,

      loadingSuggestions: false,
    };
  },

  computed: {
    isEditMode() {
      return !!this.reportId;
    },

    filteredSuggestions() {
      const usedReferences = this.accomplishments
        .map((item) => item.reference_id)
        .filter(Boolean);

      return this.suggestions.filter((suggestion) => {
        return !usedReferences.includes(suggestion.id);
      });
    },
  },

  async mounted() {
    await this.loadSuggestions();

    if (this.isEditMode) {
      await this.loadReport();
    }

    this.$nextTick(() => {
      if (this.$refs.accomplishmentInput) {
        this.$refs.accomplishmentInput.focus();
      }
    });
  },

  methods: {
    /*
    |--------------------------------------------------------------------------
    | LOAD SUGGESTIONS
    |--------------------------------------------------------------------------
    */

    async loadSuggestions() {
      this.loadingSuggestions = true;

      try {
        const response = await axios.get(
          `${API_BASE_URL}/accomplishment-reports/suggestions/${this.nameId}`
        );

        this.suggestions = response.data;
      } catch (error) {
        console.error(
          "Failed to load accomplishment suggestions:",
          error.response?.data || error
        );

        this.suggestions = [];
      } finally {
        this.loadingSuggestions = false;
      }
    },

    /*
    |--------------------------------------------------------------------------
    | LOAD EXISTING REPORT FOR EDITING
    |--------------------------------------------------------------------------
    */

    async loadReport() {
      this.loadingReport = true;

      try {
        const response = await axios.get(
          `${API_BASE_URL}/accomplishment-reports/${this.reportId}`
        );

        const report = response.data;

        this.periodStart = this.formatDateForInput(
          report.period_start
        );

        this.periodEnd = this.formatDateForInput(
          report.period_end
        );

        this.signature = report.signature || this.signature;

        /*
         * Load existing accomplishment items
         */

        this.accomplishments = (report.items || [])
          .sort((a, b) => {
            return (
              (a.display_order || 0) -
              (b.display_order || 0)
            );
          })
          .map((item) => ({
            id: this.nextId++,

            /*
             * IMPORTANT:
             *
             * Your backend returns reference_id
             * for each report item.
             */

            reference_id: item.reference_id || null,

            text: item.text || "",
          }));
      } catch (error) {
        console.error(
          "Failed to load accomplishment report:",
          error.response?.data || error
        );

        alert(
          error.response?.data?.message ||
            "Failed to load accomplishment report."
        );

        this.$emit("cancel");
      } finally {
        this.loadingReport = false;
      }
    },

    /*
    |--------------------------------------------------------------------------
    | FORMAT DATE FOR INPUT
    |--------------------------------------------------------------------------
    */

    formatDateForInput(date) {
      if (!date) {
        return "";
      }

      /*
       * If Laravel returns:
       *
       * 2026-09-29
       *
       * just use it.
       */

      if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return date;
      }

      const parsedDate = new Date(date);

      if (isNaN(parsedDate.getTime())) {
        return "";
      }

      const year = parsedDate.getFullYear();

      const month = String(
        parsedDate.getMonth() + 1
      ).padStart(2, "0");

      const day = String(
        parsedDate.getDate()
      ).padStart(2, "0");

      return `${year}-${month}-${day}`;
    },

    /*
    |--------------------------------------------------------------------------
    | ADD SUGGESTION
    |--------------------------------------------------------------------------
    */

    addSuggestion(suggestion) {
      const alreadyAdded = this.accomplishments.some(
        (item) =>
          item.reference_id === suggestion.id
      );

      if (alreadyAdded) {
        return;
      }

      this.accomplishments.push({
        id: this.nextId++,

        reference_id: suggestion.id,

        text: suggestion.text,
      });
    },

    /*
    |--------------------------------------------------------------------------
    | ADD ACCOMPLISHMENT
    |--------------------------------------------------------------------------
    */

    addAccomplishment() {
      const text = this.newAccomplishment.trim();

      if (!text) {
        return;
      }

      this.accomplishments.push({
        id: this.nextId++,

        reference_id: null,

        text,
      });

      this.newAccomplishment = "";

      this.$nextTick(() => {
        if (this.$refs.accomplishmentInput) {
          this.$refs.accomplishmentInput.focus();
        }
      });
    },

    /*
    |--------------------------------------------------------------------------
    | EDIT ACCOMPLISHMENT ITEM
    |--------------------------------------------------------------------------
    */

    editAccomplishment(item) {
      this.editingId = item.id;

      this.editingText = item.text;

      this.$nextTick(() => {
        const input = Array.isArray(
          this.$refs.editInput
        )
          ? this.$refs.editInput[0]
          : this.$refs.editInput;

        if (input) {
          input.focus();
          input.select();
        }
      });
    },

    /*
    |--------------------------------------------------------------------------
    | SAVE EDITED ITEM
    |--------------------------------------------------------------------------
    */

    saveEdit(item) {
      const text = this.editingText.trim();

      if (!text) {
        return;
      }

      item.text = text;

      /*
       * IMPORTANT:
       *
       * If the user manually edits the text,
       * remove the old library reference.
       *
       * This allows Laravel to create/find
       * the new library accomplishment.
       */

      item.reference_id = null;

      this.editingId = null;

      this.editingText = "";
    },

    /*
    |--------------------------------------------------------------------------
    | CANCEL ITEM EDIT
    |--------------------------------------------------------------------------
    */

    cancelEdit() {
      this.editingId = null;

      this.editingText = "";
    },

    /*
    |--------------------------------------------------------------------------
    | REMOVE ITEM FROM REPORT
    |--------------------------------------------------------------------------
    */

    removeAccomplishment(index) {
      this.accomplishments.splice(index, 1);
    },

    /*
    |--------------------------------------------------------------------------
    | LETTER
    |--------------------------------------------------------------------------
    */

    getLetter(index) {
      return String.fromCharCode(97 + index);
    },

    /*
    |--------------------------------------------------------------------------
    | CREATE OR UPDATE REPORT
    |--------------------------------------------------------------------------
    */

    async saveAccomplishments() {
      if (!this.accomplishments.length) {
        alert(
          "Please add at least one accomplishment."
        );

        return;
      }

      if (!this.periodStart || !this.periodEnd) {
        alert(
          "Please select the report period."
        );

        return;
      }

      if (
        new Date(this.periodEnd) <
        new Date(this.periodStart)
      ) {
        alert(
          "Period End cannot be before Period Start."
        );

        return;
      }

      this.saving = true;

      try {
        const payload = {
          /*
           * Only needed by CREATE.
           * Laravel update() does not require name_id.
           */

          ...(this.isEditMode
            ? {}
            : {
                name_id: this.nameId,
              }),

          signature: this.signature,

          period_start: this.periodStart,

          period_end: this.periodEnd,

          accomplishments:
            this.accomplishments.map(
              (item) => ({
                text: item.text,

                reference_id:
                  item.reference_id || null,
              })
            ),
        };

        let response;

        /*
         * CREATE
         */

        if (!this.isEditMode) {
          response = await axios.post(
            `${API_BASE_URL}/accomplishment-reports`,
            payload
          );
        }

        /*
         * UPDATE
         */

        else {
          response = await axios.post(
            `${API_BASE_URL}/accomplishment-reports/${this.reportId}`,
            payload
          );
        }

        console.log(
          "Accomplishment report saved:",
          response.data
        );

        /*
         * Tell parent table that the report
         * was successfully saved.
         */

        this.$emit(
          "saved",
          response.data
        );

        this.resetForm();
      } catch (error) {
        console.error(
          "Failed to save accomplishment report:",
          error
        );

        if (
          error.response?.status === 422
        ) {
          console.error(
            "Validation errors:",
            error.response.data.errors
          );
        }

        alert(
          error.response?.data?.message ||
            "Failed to save accomplishment report."
        );
      } finally {
        this.saving = false;
      }
    },

    /*
    |--------------------------------------------------------------------------
    | RESET
    |--------------------------------------------------------------------------
    */

    resetForm() {
      this.periodStart = "";

      this.periodEnd = "";

      this.newAccomplishment = "";

      this.accomplishments = [];

      this.editingId = null;

      this.editingText = "";

      this.nextId = 1;
    },

    /*
    |--------------------------------------------------------------------------
    | DRAG / REORDER
    |--------------------------------------------------------------------------
    */

    startPointerDrag(event, index) {
      if (
        !event.target.closest(
          ".accomplishment-report-drag-handle"
        )
      ) {
        return;
      }

      this.draggedIndex = index;

      this.dragging = true;

      const move = (e) => {
        if (!this.dragging) {
          return;
        }

        const elements =
          document.elementsFromPoint(
            e.clientX,
            e.clientY
          );

        const itemElement =
          elements.find((element) =>
            element.classList.contains(
              "accomplishment-report-item"
            )
          );

        if (!itemElement) {
          return;
        }

        const itemElements =
          Array.from(
            this.$el.querySelectorAll(
              ".accomplishment-report-item"
            )
          );

        const targetIndex =
          itemElements.indexOf(
            itemElement
          );

        if (
          targetIndex === -1 ||
          targetIndex ===
            this.draggedIndex
        ) {
          return;
        }

        const items = [
          ...this.accomplishments,
        ];

        const draggedItem =
          items.splice(
            this.draggedIndex,
            1
          )[0];

        items.splice(
          targetIndex,
          0,
          draggedItem
        );

        this.accomplishments =
          items;

        this.draggedIndex =
          targetIndex;
      };

      const end = () => {
        this.draggedIndex = null;

        this.dragging = false;

        window.removeEventListener(
          "pointermove",
          move
        );

        window.removeEventListener(
          "pointerup",
          end
        );
      };

      window.addEventListener(
        "pointermove",
        move
      );

      window.addEventListener(
        "pointerup",
        end
      );
    },
  },
};
</script>


<style scoped>
.accomplishment-report {
  width: 100%;
  max-width: 900px;
  margin: 0 auto;

  font-family:
    Inter,
    -apple-system,
    BlinkMacSystemFont,
    "Segoe UI",
    sans-serif;

  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
}

.accomplishment-report-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;

  padding: 20px 22px 17px;

  border-bottom: 1px solid #e5e7eb;
}

.accomplishment-report-title {
  color: #111827;
  font-size: 18px;
  font-weight: 700;
}

.accomplishment-report-subtitle {
  margin-top: 4px;
  color: #6b7280;
  font-size: 13px;
}

.accomplishment-report-close {
  width: 30px;
  height: 30px;

  border: 0;
  border-radius: 6px;

  background: transparent;
  color: #6b7280;

  font-size: 23px;
  cursor: pointer;
}

.accomplishment-report-close:hover {
  background: #f3f4f6;
  color: #111827;
}

.accomplishment-report-period {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;

  padding: 16px 22px 0;
}

.accomplishment-report-period-field label {
  display: block;
  margin-bottom: 6px;

  color: #374151;
  font-size: 12px;
  font-weight: 600;
}

.accomplishment-report-period-field input {
  width: 100%;
  height: 42px;
  box-sizing: border-box;

  padding: 0 12px;

  border: 1px solid #d1d5db;
  border-radius: 8px;

  outline: none;
}

.accomplishment-report-period-field input:focus {
  border-color: #2563eb;
}

.accomplishment-report-hint {
  margin: 10px 22px 0;

  color: #9ca3af;
  font-size: 11px;
}

.accomplishment-report-form {
  padding: 16px 22px 12px;
}

.accomplishment-report-input-wrap {
  display: flex;
  gap: 8px;
}

.accomplishment-report-input-wrap input {
  flex: 1;
  height: 40px;

  padding: 0 11px;

  border: 1px solid #d1d5db;
  border-radius: 6px;

  outline: none;
}

.accomplishment-report-input-wrap input:focus {
  border-color: #2563eb;
}

.accomplishment-report-add {
  height: 40px;

  padding: 0 16px;

  border: 0;
  border-radius: 6px;

  background: #2563eb;
  color: #fff;

  font-weight: 600;
  cursor: pointer;
}

.accomplishment-report-add:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.accomplishment-report-body {
  max-height: 400px;
  overflow-y: auto;
  padding: 0 22px;
}

.accomplishment-report-list {
  border-top: 1px solid #f3f4f6;
}

.accomplishment-report-item {
  display: flex;
  align-items: center;
  gap: 10px;

  min-height: 48px;

  border-bottom: 1px solid #f0f1f3;
}

.accomplishment-report-drag-handle {
  cursor: grab;
  color: #9ca3af;
}

.accomplishment-report-number {
  width: 22px;
  color: #374151;
  font-weight: 600;
}

.accomplishment-report-item-text {
  flex: 1;
  color: #374151;
  font-size: 14px;
}

.accomplishment-report-item-actions {
  display: flex;
  gap: 2px;
}

.accomplishment-report-action {
  padding: 5px 7px;

  border: 0;
  border-radius: 4px;

  background: transparent;
  color: #2563eb;

  font-size: 12px;
  cursor: pointer;
}

.accomplishment-report-action-danger {
  color: #dc2626;
}

.accomplishment-report-edit-wrap {
  display: flex;
  align-items: center;
  gap: 7px;
  flex: 1;
}

.accomplishment-report-edit-input {
  flex: 1;
  height: 34px;

  padding: 0 9px;

  border: 1px solid #2563eb;
  border-radius: 5px;
  outline: none;
}

.accomplishment-report-edit-actions {
  display: flex;
  gap: 3px;
}

.accomplishment-report-save,
.accomplishment-report-cancel {
  padding: 5px 8px;

  border: 0;
  border-radius: 4px;

  cursor: pointer;
}

.accomplishment-report-save {
  background: #16a34a;
  color: #fff;
}

.accomplishment-report-cancel {
  background: #f3f4f6;
  color: #4b5563;
}

.accomplishment-report-empty {
  padding: 45px 20px;
  text-align: center;
}

.accomplishment-report-empty-icon {
  display: flex;
  align-items: center;
  justify-content: center;

  width: 42px;
  height: 42px;

  margin: 0 auto 10px;

  border-radius: 50%;

  background: #eff6ff;
  color: #2563eb;
}

.accomplishment-report-empty-title {
  color: #374151;
  font-size: 14px;
  font-weight: 600;
}

.accomplishment-report-empty-text {
  margin-top: 4px;
  color: #9ca3af;
  font-size: 12px;
}

.accomplishment-report-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;

  padding: 13px 22px;

  border-top: 1px solid #e5e7eb;

  background: #fafafa;
}

.accomplishment-report-count {
  color: #6b7280;
  font-size: 12px;
}

.accomplishment-report-footer-actions {
  display: flex;
  gap: 7px;
}

.accomplishment-report-cancel-modal,
.accomplishment-report-done {
  height: 34px;
  padding: 0 13px;

  border-radius: 5px;

  font-size: 13px;
  font-weight: 600;

  cursor: pointer;
}

.accomplishment-report-cancel-modal {
  border: 1px solid #d1d5db;
  background: #fff;
  color: #4b5563;
}

.accomplishment-report-done {
  border: 1px solid #2563eb;
  background: #2563eb;
  color: #fff;
}

.accomplishment-report-done:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.accomplishment-report-suggestions {
  margin: 0 22px 14px;
}

.accomplishment-report-suggestions-toggle {
  display: flex;
  justify-content: space-between;

  width: 100%;
  padding: 8px 0;

  border: 0;
  background: transparent;

  color: #374151;
  cursor: pointer;
}

.accomplishment-report-suggestions-list {
  display: flex;
  flex-direction: column;

  border: 1px solid #e5e7eb;
  border-radius: 7px;

  overflow: hidden;
}

.accomplishment-report-suggestion {
  display: flex;
  align-items: center;

  width: 100%;
  padding: 9px 11px;

  border: 0;
  border-bottom: 1px solid #f3f4f6;

  background: #fff;

  text-align: left;
  cursor: pointer;
}

.accomplishment-report-suggestion-text {
  flex: 1;

  overflow: hidden;

  color: #374151;

  font-size: 12px;

  white-space: nowrap;
  text-overflow: ellipsis;
}

.accomplishment-report-suggestion-usage {
  margin-right: 8px;
  color: #9ca3af;
  font-size: 11px;
}

.accomplishment-report-suggestion-add {
  color: #2563eb;
  font-size: 16px;
}

@media (max-width: 600px) {
  .accomplishment-report-period {
    grid-template-columns: 1fr;
  }

  .accomplishment-report-item-actions {
    flex-direction: column;
  }

  .accomplishment-report-footer {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }

  .accomplishment-report-footer-actions {
    justify-content: flex-end;
  }
}
</style>
