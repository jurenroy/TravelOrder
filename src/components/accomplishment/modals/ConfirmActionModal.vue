<template>
  <div v-if="visible" class="overlay" @click.self="close">
    <div class="modal-box">
      <div class="modal-header">
        <h4>Confirm Action</h4>

        <button class="close" @click="close">✕</button>
      </div>

      <div class="modal-body">
        <div class="icon">⚠️</div>

        <p>
          Are you sure you want to

          <strong>
            {{ actionLabel }}
          </strong>

          this document?
        </p>

        <p class="document-name">
          {{ document ? document.name : "" }}
        </p>

        <textarea
          v-if="requireReason"
          v-model="reason"
          class="reason"
          rows="4"
          placeholder="Reason / remarks..."
        ></textarea>
      </div>

      <div class="modal-footer">
        <button class="cancel" @click="close">No</button>

        <button class="confirm" @click="confirm">Yes, Continue</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "ConfirmActionModal",

  props: {
    visible: {
      type: Boolean,

      default: false,
    },

    document: {
      type: Object,

      default: null,
    },

    action: {
      type: String,

      default: "",
    },
  },

  data() {
    return {
      reason: "",
    };
  },

  computed: {
    actionLabel() {
      const labels = {
        approve: "approve",

        cancel: "cancel",

        delete: "delete",

        remove: "remove",
      };

      return labels[this.action] || this.action;
    },

    requireReason() {
      return ["cancel", "delete", "remove"].includes(this.action);
    },
  },

  methods: {
    confirm() {
      this.$emit(
        "confirm",

        {
          action: this.action,

          document: this.document,

          reason: this.reason,
        }
      );

      this.close();
    },

    close() {
      this.reason = "";

      this.$emit("close");
    },
  },
};
</script>

<style scoped>
.overlay {
  position: fixed;

  inset: 0;

  background: rgba(0, 0, 0, 0.45);

  display: flex;

  justify-content: center;

  align-items: center;

  z-index: 10000;
}

.modal-box {
  width: 420px;

  max-width: 95%;

  background: white;

  border-radius: 8px;

  overflow: hidden;
}

.modal-header {
  display: flex;

  justify-content: space-between;

  align-items: center;

  padding: 15px;

  background: #f8f9fa;

  border-bottom: 1px solid #ddd;
}

.close {
  width: 32px;

  height: 32px;

  border-radius: 50%;

  border: none;

  background: #dc3545;

  color: white;

  cursor: pointer;
}

.modal-body {
  padding: 25px;

  text-align: center;
}

.icon {
  font-size: 40px;

  margin-bottom: 10px;
}

.document-name {
  padding: 10px;

  background: #f1f1f1;

  border-radius: 5px;

  font-weight: bold;
}

.reason {
  width: 100%;

  margin-top: 15px;

  resize: none;

  padding: 10px;

  border: 1px solid #ccc;

  border-radius: 5px;
}

.modal-footer {
  padding: 15px;

  display: flex;

  justify-content: flex-end;

  gap: 10px;

  border-top: 1px solid #ddd;
}

.cancel,
.confirm {
  padding: 8px 18px;

  border: none;

  border-radius: 5px;

  color: white;

  cursor: pointer;
}

.cancel {
  background: #6c757d;
}

.confirm {
  background: #dc3545;
}

@media (max-width: 768px) {
  .modal-box {
    width: 100%;

    border-radius: 0;
  }
}
</style>
