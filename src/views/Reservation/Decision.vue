<template>
  <div class="decision-overlay" @click.self="$emit('cancel')">
    <div class="decision-modal">

      <h3 class="decision-title">{{ title }}</h3>

      <p class="decision-sub">
        {{ reservation.reference_no }} — {{ reservation.requester_name }}
      </p>

      <!-- <div class="decision-field">
        <label>Your name</label>
        <input
          type="text"
          v-model="decidedBy"
          placeholder="e.g. Liberty B. Daitia"
        />
      </div> -->

      <div class="decision-field">
        <label>Note <span class="decision-note">Optional</span></label>
        <textarea
          v-model="note"
          rows="3"
          placeholder="Reason or remarks..."
        ></textarea>
      </div>

      <div class="decision-actions">
        <button class="decision-btn decision-btn-ghost" @click="$emit('cancel')">
          Cancel
        </button>

        <button
          class="decision-btn"
          :class="confirmClass"
          @click="confirm"
        >
          Confirm {{ status }}
        </button>
      </div>

    </div>
  </div>
</template>

<script>
import { useAuthStore } from '../../store/auth';

export default {
  name: 'DecisionModal',
  props: {
    reservation: { type: Object, required: true },
    status: { type: String, required: true }
  },
  data() {
    const authStore = useAuthStore();
    return { decidedBy: String(authStore.name_id ?? ''), note: '' }
  },
  computed: {
    title() { return this.status[0].toUpperCase() + this.status.slice(1) + ' this request?' },
    confirmClass() {
      return {
        approved: 'decision-btn-primary',
        rejected: 'decision-btn-danger',
        archived: 'decision-btn-ghost'
      }[this.status] || 'decision-btn-primary'
    }
  },
  methods: {
    confirm() {
      this.$emit('confirm', { approved_by: this.decidedBy || null, decision_note: this.note || null })
    }
  }
}
</script>

<style scoped>
.decision-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 18, 0.60);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 999;
  animation: decision-fade-in 0.2s ease;
}

.decision-modal {
  background: #ffffff;
  width: 100%;
  max-width: 430px;
  padding: 28px;
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.18);
  animation: decision-slide-up 0.25s ease;
}

.decision-title {
  font-size: 21px;
  font-weight: 700;
  color: #202820;
  margin: 0 0 8px;
}

.decision-sub {
  color: #858b85;
  font-size: 13px;
  margin: 0 0 24px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.decision-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 18px;
}

.decision-field label {
  font-size: 13px;
  font-weight: 600;
  color: #39443b;
}

.decision-note {
  font-size: 11px;
  font-weight: 400;
  color: #999;
  margin-left: 4px;
}

.decision-field input,
.decision-field textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 12px 14px;
  border: 1px solid #e1e5e1;
  border-radius: 9px;
  background: #fafbfa;
  color: #263126;
  font-family: inherit;
  font-size: 14px;
  outline: none;
  transition: all 0.2s ease;
}

.decision-field input:focus,
.decision-field textarea:focus {
  border-color: #789879;
  background: #fff;
  box-shadow: 0 0 0 3px rgba(83, 130, 86, 0.10);
}

.decision-field textarea {
  resize: vertical;
  min-height: 85px;
}

.decision-field input::placeholder,
.decision-field textarea::placeholder {
  color: #a5aaa5;
}

.decision-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 24px;
}

.decision-btn {
  border: none;
  padding: 11px 19px;
  border-radius: 9px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.decision-btn-primary {
  background: #315e3b;
  color: #fff;
}

.decision-btn-primary:hover {
  background: #244b2d;
  transform: translateY(-1px);
}

.decision-btn-danger {
  background: #c74343;
  color: #fff;
}

.decision-btn-danger:hover {
  background: #a93232;
  transform: translateY(-1px);
}

.decision-btn-ghost {
  background: #f1f3f1;
  color: #555e55;
}

.decision-btn-ghost:hover {
  background: #e5e9e5;
}

@keyframes decision-fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes decision-slide-up {
  from {
    opacity: 0;
    transform: translateY(15px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Mobile responsive */
@media (max-width: 480px) {
  .decision-overlay {
    padding: 14px;
  }

  .decision-modal {
    padding: 21px 18px;
    border-radius: 13px;
  }

  .decision-title {
    font-size: 18px;
  }

  .decision-sub {
    font-size: 12px;
    margin-bottom: 19px;
  }

  .decision-field input,
  .decision-field textarea {
    font-size: 13px;
    padding: 11px 12px;
  }

  .decision-actions {
    gap: 8px;
  }

  .decision-btn {
    padding: 10px 14px;
    font-size: 12px;
  }
}
</style>
