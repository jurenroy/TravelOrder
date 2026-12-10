<template>
  <div class="remove-coa-overlay">
    <div class="remove-coa-modal">
      <div class="remove-coa-icon">
        🗑️
      </div>

      <h2>Remove Certificate of Appearance?</h2>

      <p>
        Are you sure you want to remove the Certificate of Appearance?
        This action cannot be undone.
      </p>

      <div class="remove-coa-actions">
        <button
          type="button"
          class="btn-secondary"
          @click="$emit('close')"
        >
          No
        </button>

        <button
          type="button"
          class="btn-danger"
          :disabled="loading"
          @click="removeCoa"
        >
          {{ loading ? "Removing..." : "Yes, Remove" }}
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";
import { API_BASE_URL } from "@/config";

export default {
  props: {
    travelOrderId: {
      type: [Number, String],
      required: true,
    },
  },

  emits: ["close", "uploaded"],

  data() {
    return {
      loading: false,
    };
  },

  methods: {
    async removeCoa() {
      this.loading = true;

      try {
        const response = await axios.post(
          `${API_BASE_URL}/update_form/${this.travelOrderId}`,
          {
            coa: null,
          }
        );

        this.$emit("uploaded", response.data);
        this.$emit("close");
      } catch (error) {
        console.error("Failed to remove COA:", error);

        alert("Failed to remove Certificate of Appearance.");
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>

<style scoped>
.remove-coa-overlay {
  position: fixed;
  inset: 0;

  z-index: 9999;

  display: flex;
  align-items: center;
  justify-content: center;

  padding: 20px;

  background: rgba(15, 23, 42, 0.65);
  backdrop-filter: blur(8px);
}

.remove-coa-modal {
  width: 420px;
  max-width: 95vw;

  padding: 30px;

  background: white;

  border-radius: 20px;

  text-align: center;

  box-shadow: 0 25px 70px rgba(0, 0, 0, 0.25);
}

.remove-coa-icon {
  width: 60px;
  height: 60px;

  margin: 0 auto 18px;

  display: flex;
  align-items: center;
  justify-content: center;

  border-radius: 50%;

  background: #fee2e2;

  font-size: 28px;
}

.remove-coa-modal h2 {
  margin: 0 0 10px;

  font-size: 22px;

  color: #1e293b;
}

.remove-coa-modal p {
  margin: 0;

  color: #64748b;

  font-size: 14px;

  line-height: 1.6;
}

.remove-coa-actions {
  display: flex;

  justify-content: center;

  gap: 12px;

  margin-top: 25px;
}

.btn-secondary,
.btn-danger {
  min-width: 120px;

  padding: 11px 20px;

  border: none;

  border-radius: 10px;

  font-weight: 600;

  cursor: pointer;
}

.btn-secondary {
  background: #e2e8f0;

  color: #334155;
}

.btn-danger {
  background: #ef4444;

  color: white;
}

.btn-danger:hover {
  background: #dc2626;
}

.btn-danger:disabled {
  opacity: 0.5;

  cursor: not-allowed;
}

@media (max-width: 480px) {
  .remove-coa-actions {
    flex-direction: column-reverse;
  }

  .btn-secondary,
  .btn-danger {
    width: 100%;
  }
}
</style>