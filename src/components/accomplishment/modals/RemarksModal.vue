<template>
  <div v-if="visible" class="overlay" @click.self="close">
    <div class="modal-box">
      <div class="modal-header">
        <h4>Document Remarks</h4>

        <button class="close" @click="close">✕</button>
      </div>

      <div class="modal-body">
        <p>
          Document:

          <strong>
            {{ document ? document.name : "" }}
          </strong>
        </p>

        <label> Compliance Status </label>

        <select v-model="status" class="input">
          <option value="Complete">Complete</option>

          <option value="Incomplete">Incomplete</option>
        </select>

        <label> Remarks </label>

        <textarea
          v-model="remarks"
          class="textarea"
          rows="5"
          placeholder="Enter remarks..."
        ></textarea>
      </div>

      <div class="modal-footer">
        <button class="cancel" @click="close">Cancel</button>

        <button class="save" @click="save">Save Remarks</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "RemarksModal",

  props: {
    visible: {
      type: Boolean,

      default: false,
    },

    document: {
      type: Object,

      default: null,
    },
  },

  data() {
    return {
      status: "Incomplete",

      remarks: "",
    };
  },

  watch: {
    document: {
      immediate: true,

      handler(value) {
        if (value && value.data) {
          this.status = value.data.status || "Incomplete";

          this.remarks = value.data.remarks || "";
        }
      },
    },
  },

  methods: {
    save() {
      this.$emit(
        "save",

        {
          document: this.document,

          status: this.status,

          remarks: this.remarks,
        }
      );

      this.close();
    },

    close() {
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
  width: 450px;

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
  border: none;

  background: #dc3545;

  color: white;

  width: 32px;

  height: 32px;

  border-radius: 50%;

  cursor: pointer;
}

.modal-body {
  padding: 20px;
}

label {
  display: block;

  margin-top: 15px;

  margin-bottom: 5px;

  font-weight: bold;
}

.input,
.textarea {
  width: 100%;

  padding: 10px;

  border: 1px solid #ccc;

  border-radius: 5px;
}

.textarea {
  resize: none;
}

.modal-footer {
  padding: 15px;

  display: flex;

  justify-content: flex-end;

  gap: 10px;

  border-top: 1px solid #ddd;
}

.cancel,
.save {
  padding: 8px 18px;

  border: none;

  border-radius: 5px;

  cursor: pointer;

  color: white;
}

.cancel {
  background: #6c757d;
}

.save {
  background: #198754;
}

@media (max-width: 768px) {
  .modal-box {
    width: 100%;

    border-radius: 0;
  }
}
</style>
