<template>
  <div class="credit-container">

    <div class="credit-damn">
        

        <h1 class="credit-title">Leave Credits</h1>
        
        <!-- TOTAL CARD -->        
         <h1 class="credit-title-total">Total Balance: {{ summary.total }}</h1>

         <button class="credit-fab" @click="showModal = true" v-if="[76, 97].includes(userId)">
            + Add Balance
        </button>
        
    </div>
    

    <!-- DYNAMIC BREAKDOWN -->
    <div class="credit-grid">
      <LeaveCard
        v-for="(item, index) in summary.breakdown"
        :key="index"
        :item="item"
      />
    </div>

    <!-- HISTORY -->
    <!-- TOGGLE BUTTONS -->
    <div class="toggle-wrapper" v-if="[76, 97].includes(userId)">

      <!-- sliding background -->
      <div
        class="slider"
        :class="activeTab"
      ></div>

      <button
        class="toggle-btn"
        :class="{ active: activeTab === 'history' }"
        @click="activeTab = 'history'"
      >
        History
      </button>

      <button
        class="toggle-btn"
        :class="{ active: activeTab === 'summary' }"
        @click="activeTab = 'summary'"
      >
        Summary
      </button>

    </div>

    <!-- TABLE SWITCH -->
    <div>
      <HistoryTable
        v-if="activeTab === 'history'"
        :history="summary.history"
      />

      <SummaryTable
        v-if="activeTab === 'summary'"
      />
    </div>
    <!-- FLOATING ACTION BUTTON -->
    

    <!-- MODAL -->
    <div v-if="showModal" class="credit-modal-overlayi" @click.self="showModal = false">
        
      <div class="credit-modali">
        <LeaveForm @refresh="fetchData" />
      </div>
    </div>

  </div>
</template>


<script>
import axios from "axios";


import LeaveForm from "@/components/leavebenefit/LeaveForm.vue";
import LeaveCard from "@/components/leavebenefit/LeaveCard.vue";
import HistoryTable from "@/components/leavebenefit/HistoryTable.vue";
import SummaryTable from "@/components/leavebenefit/SummaryTable.vue";
import { useAuthStore } from '../../store/auth';
import { API_BASE_URL } from "@/config";

const api = axios.create({
  baseURL: `${API_BASE_URL}`,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

export default {
    components: {    
    LeaveForm,
    LeaveCard,
    HistoryTable,
    SummaryTable,
  },
  data() {
    const authStore = useAuthStore();
    return {
      summary: {
        total: 0,
        breakdown: [],
        history: [],
      },
      userId: authStore.name_id,
      showModal: false,
      offset: 0,
      limit: 10,
      activeTab: "history"
    };
  },

  methods: {
    async fetchData() {

      // SUMMARY
      const res = await api.get(`/leave-benefits/balance/${this.userId}`);
      this.summary.total = res.data.data.total;
      this.summary.breakdown = res.data.data.breakdown;
      console.log(this.summary.breakdown)

      // HISTORY
      const res2 = await api.get(
        `/leave-benefits/history/${this.userId}/${this.limit}/${this.offset}`
      );

      const newData = res2.data;

      const existingIds = new Set(
        this.summary.history.map(i => i.id)
      );

      this.summary.history.push(
        ...newData.filter(i => !existingIds.has(i.id))
      );

      this.offset += this.limit;
    },
  },

  mounted() {
    this.fetchData();
  },
};
</script>

<style>
.credit-container {
  padding: 30px;
}
.credit-damn {
  display: flex;
  justify-content: space-between;
}


.credit-title {
  font-size: 28px;
  color: black;
  margin-bottom: 20px;
}
.credit-title-total {
  font-size: 28px;
  color: black;
  margin-bottom: 20px;
}

.credit-total-card {
  background: linear-gradient(90deg, #ffffff, #e9e9e9);
  border: 2px solid gold;
  padding: 10px;
  font-size: 30px;
  border-radius: 12px;
  margin-bottom: 10px;
  display: flex;
}

.credit-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(50px, 1fr));
  gap: 15px;
}

/* FLOATING BUTTON */
.credit-fab {
  background: gold;
  color: black;
  border: none;
  padding: 15px 20px;
  border-radius: 30px;
  font-weight: bold;
  cursor: pointer;
  box-shadow: 0 0 20px rgba(255, 215, 0, 0.-4);
}
@media (max-width: 767px) {
 .credit-damn{
    flex-direction: column;
    align-items: center;
 }
  /* swap order */
   .credit-title-total {
    order: 2;
    margin-bottom: 10px;
  }
  .credit-fab {
    width: 100%;
    margin: -10px;
  }
}

/* MODAL */
.credit-modal-overlayi {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.-7);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 0px;
}

.credit-modali {
  background: #ffffff;
  border-radius: 12px;
  border: 1px solid gold;
}
.toggle-wrapper {
  position: relative;
  display: flex;
  width: 300px;
  margin: 20px auto;
  background: #000;
  border-radius: 12px;
  overflow: hidden;
  border: 2px solid #000;
}

/* THE MOVING BACKGROUND */
.slider {
  position: absolute;
  top: 0;
  left: 0;
  width: 50%;
  height: 100%;
  background: linear-gradient(180deg, #f0c36d, #b8860b);
  transition: transform 0.3s ease;
  z-index: 0;
}

/* move right */
.slider.summary {
  transform: translateX(100%);
}

.toggle-btn {
  flex: 1;
  padding: 14px;
  font-weight: bold;
  border: none;
  background: transparent;
  color: white;
  cursor: pointer;
  z-index: 0;
  position: relative;
  transition: color 0.2s ease;
}

.toggle-btn.active {
  color: black;
}
</style>