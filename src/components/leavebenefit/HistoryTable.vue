<template>
  <div>
    <h3>History</h3>

    <table class="history-table">
      <thead style="z-index: 0;">
        <tr>
          <th>Description</th>
          <th>Type</th>
          <th>Value</th>
        </tr>
      </thead>

      <tbody>
        <tr v-for="item in history" :key="item.id">
          <td class="description-cell" @click="openPDF(item)">
            <div class="description">
              {{ item.description }}
            </div>
            <small class="date">
              {{ formatDate(item.created_at) }}
            </small>
          </td>

          <td>{{ item.type }}</td>
           <td  @click="openModal(item)">
                {{ item.value }}
            </td>
        </tr>
      </tbody>
    </table>

    <!-- MODAL -->
  <div v-if="selected" class="modal-overlay" @click.self="closeModal">
    <div class="modal-box">
         <span :class="selected.type" style="font-size: 40px; font-weight: bolder;">
          {{ selected.type === 'credit' ? '+ Credit' : '- Debit' }} ({{ selected.value }})
        </span>
      <p style="font-size: 20px; font-weight: bolder; color: black;">Before the update, your balance was {{ selected.before }}; after the adjustment, it became {{ selected.after }}. Ref No. {{selected.reference_id}}</p>
    </div>
  </div>
  </div>

  <div v-if="selectedPDF" class="global-pdf-modal-overlay" @keydown.esc="closePDF" tabindex="0">
    <div class="global-pdf-modal-content">
        <button class="global-close-btn" @click="closePDF">✖</button>
    <PDFLeaveForm :leaveform_id="String(selectedPDF)" />
    </div>
    </div>
</template>

<script>
import PDFLeaveForm from '@/views/leaveform/PDF.vue';

export default {
  props: ["history"],
  components: {
    PDFLeaveForm
  },
  data() {
    return {
      selected: null,
      selectedPDF: null
    };
  },
  methods: {
    formatDate(date) {
      if (!date) return "";

      return new Date(date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "2-digit",
      });
    },
    openModal(item) {
      this.selected = item;

      // lock scroll
      document.body.style.overflow = "hidden";

      // mobile back button support
      window.history.pushState({ modal: true }, "");
    },
    closeModal() {
      this.selected = null;
      document.body.style.overflow = "auto";
    },
    handlePopState() {
      if (this.selected) {
        this.closeModal();
      } 
      if (this.selectedPDF) {
        this.closePDF();
      }
    },
    openPDF(item) {
      const match = item.description.match(/leave form\s+(\d+)/i);
      this.selectedPDF = match ? match[1] : null;
      console.log(match ? match[1] : null)

      // lock scroll
      document.body.style.overflow = "hidden";

      // mobile back button support
      window.history.pushState({ modal: true }, "");
    },
    closePDF() {
      this.selectedPDF = null;
      document.body.style.overflow = "auto";
    },
  },

  mounted() {
    window.addEventListener("popstate", this.handlePopState);
  },

  beforeUnmount() {
    window.removeEventListener("popstate", this.handlePopState);
  }
};
</script>

<style scoped>
.history-table {
  width: 100%;
  border-collapse: collapse;
}

.history-table th,
.history-table td {
  border: 1px solid #ddd;
  padding: 10px;
  vertical-align: top;
}

.description-cell {
  text-align: left;
}

.description {
  font-weight: 500;
}

.date {
  display: block;
  margin-top: 4px;
  font-size: 12px;
  color: #888;
}

.value-link {
  cursor: pointer;
  color: rgb(0, 0, 0);
  font-weight: bold;
}

.value-link:hover {
  opacity: 0.8;
}

/* OVERLAY */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 999;
}

/* BOX */
.modal-box {
  background: linear-gradient(145deg, #ffffff, #f9f7f2);
  border: 3px solid rgba(212, 175, 55, 0.35); /* soft gold */
  padding: 22px;
  border-radius: 16px;
  width: 340px;
  color: #1a1a1a;
  box-shadow: 
    0 10px 30px rgba(0, 0, 0, 0.08),
    0 2px 8px rgba(212, 175, 55, 0.12);
  font-family: "Inter", sans-serif;
  position: relative;
  animation: popIn 0.2s ease-out;
}
@keyframes popIn {
  from {
    transform: scale(0.95);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

/* TYPE COLORS */
.credit {
  color: #00ff88;
  font-weight: bold;
}

.debit {
  color: #ff4d4d;
  font-weight: bold;
}

.close-btni {
  margin-top: 15px;
  padding: 8px 12px;
  background: rgb(255, 0, 0);
  border: none;
  cursor: pointer;
  font-weight: bold;
  border-radius: 8px;
}
</style>
