<template>
    <!-- <button @click="fetchList">↻ Refresh</button> -->
    <div class="luxury-title notprintable">    
        <div class="radio-inputs">
          <label
            class="radio"
            v-for="t in tabs"
            :key="t"
          >
            <input
              type="radio"
              name="status"
              :value="t"
              :checked="activeTab === t"
              @change="changeTab(t)"
            >
            <span class="name">
              {{ t[0].toUpperCase() + t.slice(1) }}
            </span>
          </label>
        </div>
    </div>

    <div class="luxury-search-container notprintable">
  <div class="luxury-search-bar">
    <div class="luxury-search-box">
      <img
        class="luxury-search-icon"
        @click="fetchData(true)"
        src="../../assets/search.png"
        alt="Search"
        style="cursor: pointer;"
      />

      <input
        class="luxury-search-input"
        type="text"
        v-model="search"
        @keyup.enter="fetchData(true)"
        placeholder="Search name, ref #, title..."
      />
    </div>
  </div>
</div>

    <div class="outer notprintable">
      <div v-if="loading" class="loader"></div> 
      <div v-else-if="errorMsg"
           style="color: var(--danger); font-weight: bold; text-align: center;">
          {{ errorMsg }}
      </div>
      
      <div v-else-if="!filtered.length"
           style="font-weight: bold; text-align: center;">
          No {{ activeTab }} reservations.
      </div>

      <div v-else class="scrollable-table"  @scroll.passive="handleScroll" ref="scrollContainer">
        <table>
          <thead>
            <tr>
              <th>Ref #</th><th>Requester</th><th>Division</th><th>Schedule</th>
              <th>Purpose</th><th>Pax</th><th>Status</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in filtered" :key="r.id">
              <td><b>{{ r.reference_no }}</b></td>
              <td>{{ r.requester_name }}</td>
              <td>{{ r.division_name }}</td>
              <td>
                <div class="sched" v-for="s in r.schedule" :key="s.date">
                  {{ niceDate(s.date) }} · {{ formatTime(s.from) }}–{{ formatTime(s.to) }}
                </div>
              </td>
              <td>{{ r.purpose }}<br /><span class="muted">{{ r.purpose_title }}</span></td>
              <td>{{ r.participants }}</td>
              <td><StatusBadge :status="r.status" /></td>
              <td>
                <div class="status-actions">
                  <button
                    v-if="r.status !== 'approved' && r.status !== 'rejected' && r.status !== 'archived'"
                    @click="openDecision(r, 'approved')">
                    Approve
                </button>
                
                <button
                    v-if="r.status !== 'approved' && r.status !== 'rejected' && r.status !== 'archived'"
                    @click="openDecision(r, 'rejected')">
                    Reject
                </button>
                
                <button
                    v-if="r.status !== 'archived'"
                    @click="openDecision(r, 'archived')">
                    Archive
                </button>
                  <button v-if="r.status === 'archived' || r.status === 'rejected'" @click="restore(r)">Restore</button>
                  <button @click="openPdf(r)">PDF</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <ReservationPdfModal v-if="pdfTarget" :reservation="pdfTarget" @close="pdfTarget = null" />

    <DecisionModal
      v-if="decisionTarget"
      :reservation="decisionTarget"
      :status="decisionStatus"
      @confirm="confirmDecision"
      @cancel="decisionTarget = null"
    />

</template>

<script>
import StatusBadge from './Status.vue'
import DecisionModal from './Decision.vue'
import ReservationPdfModal from './PDF.vue'
import { api } from '@/api.js'
import { API_BASE_URL } from '@/config.js'
import axios from 'axios'
import { niceDate, formatTime } from '@/utils/date'

export default {
  name: 'ApprovalsView',
  components: { StatusBadge, DecisionModal, ReservationPdfModal },
  data() {
    return {
      tabs: ['pending', 'approved', 'rejected', 'archived', 'all'],
      activeTab: 'pending',
      list: [],
      search: '',
      loading: false,
      errorMsg: '',
      decisionTarget: null,
      decisionStatus: '',
      pdfTarget: null
    }
  },
  computed: {
    filtered() {
      const q = this.search.trim().toLowerCase()
      if (!q) return this.list
      return this.list.filter(r =>
        [r.reference_no, r.requester_name, r.division_name, r.purpose_title]
          .some(v => (v || '').toLowerCase().includes(q))
      )
    }
  },
  mounted() {
    this.fetchList()
    window.addEventListener('afterprint', this.handleAfterPrint)
  },
  beforeUnmount() {
    window.removeEventListener('afterprint', this.handleAfterPrint)
  },
  methods: {
    niceDate,
    formatTime,
    printPage() {
      setTimeout(() => {
        window.print()
      }, 500)
    },
    handleAfterPrint() {
        this.pdfTarget = null
    },
    // Fetch the full record (includes the signature) before showing the form
    async openPdf(r) {
        try {
            const res = await api.getReservation(r.id)
            this.pdfTarget = res.data
            // Only fetch if approved_by is not null
            if (this.pdfTarget.approved_by) {
                const approver = await axios.get(
                `${API_BASE_URL}/get_reference_data`,
                {
                    params: {
                        name_id: this.pdfTarget.approved_by
                    }
                })

                this.pdfTarget.approver_details = approver.data

            } else {
                this.pdfTarget.approver_details = null
            }

        } catch (e) {
            this.pdfTarget = r
        }

        this.printPage()
    },

    async fetchList() {
      this.loading = true
      this.errorMsg = ''
      try {
        const res = await api.getReservations(this.activeTab)
        this.list = res.data
      } catch (e) {
        this.list = []
        this.errorMsg = 'Could not load reservations — is the backend running?'
      } finally {
        this.loading = false
      }
    },
    changeTab(t) {
      this.activeTab = t
      this.fetchList()
    },
    openDecision(r, status) {
      this.decisionTarget = r
      this.decisionStatus = status
    },
    async confirmDecision(payload) {
      await this.setStatus(this.decisionTarget, this.decisionStatus, payload)
      this.decisionTarget = null
    },
    restore(r) {
      return this.setStatus(r, 'pending', {})
    },
    async setStatus(r, status, extra = {}) {
      try {
        await api.updateStatus(r.id, { status, ...extra })
        await this.fetchList()
      } catch (e) {
        alert('Could not update status — is the backend running?')
      }
    }
  }
}
</script>


