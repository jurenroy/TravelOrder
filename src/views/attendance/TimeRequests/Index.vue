<template>

    <div class="timerequest_container">

        <div class="timerequest_header">

            <h2>Time Requests</h2>

            <button
                type="button"
                class="timerequest_button"
                @click="addRequest"
            >
                + Add Request
            </button>

        </div>

        <div class="luxury-search-container">
  <div class="luxury-title">    
    <div class="radio-inputs">
      <label class="radio" v-for="option in options" :key="option">
        <input type="radio" name="status" v-model="selectedStatus" :value="option">
        <span class="name">
          {{ option }}
          <span class="pending-count" v-if="option == 'Pending'">{{ pendingCount < 9 ? pendingCount : '9+'}}</span>
        </span>
      </label>
    </div>
    <div>
      <!-- <select v-model="numberOfRows" id="rows">
        <option v-for="rows in rowOptions" :key="rows" :value="rows">
          {{ rows }}
        </option>
      </select> -->
    </div>
  </div>
  <div class="luxury-search-bar">
    <div v-if="mawala" class="luxury-search-box">
      <img class="luxury-search-icon" @click="fetchData(true)" src="../../assets/search.png" alt="Search" style="cursor: pointer;"/>
      <input class="luxury-search-input" type="text" v-model="searchQuery" @keyup.enter="fetchData(true) "placeholder="Search TO number or Name" />
    </div>
    
    <button v-if="mawala && [2, 15, 24, 76, 100].includes(nameId)" class="luxury-btn" @click="downloadCSV">
      <div class="luxury-btn-icon">
        <img class="luxury-download-icon" src="../../assets/download_excel.png" alt="Download" />
      </div>
      <div class="luxury-btn-text">Download Summary Reports</div>
    </button>
  </div>
</div>
        <div class="outer">
        <div class="scrollable-table"  @scroll.passive="handleScroll" ref="scrollContainer">

            <table>

                <thead>

                    <tr>
                        <th>Name</th>
                        <th>Reason</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>

                </thead>


                <tbody>

                    <tr
                        v-for="request in timeRequests"
                        :key="request?.id"
                    >

                        

                        <td>
                            {{ request?.name.toUpperCase() }}
                        </td>

                        <td>
                            {{ request?.reason || '-' }}
                        </td>

                        <td>

                            <span
                                class="timerequest_status"
                                :class="request?.status?.toLowerCase()"
                            >
                                {{ request?.status }}
                            </span>

                        </td>

                        

                        <td>

                            <button
                                type="button"
                                class="timerequest_view_button"
                                @click="approveRequest(request)"
                            >
                                View
                            </button>

                        </td>

                    </tr>


                    <tr v-if="timeRequests.length === 0">

                        <td
                            colspan="6"
                            class="timerequest_empty"
                        >
                            No time requests found.
                        </td>

                    </tr>

                </tbody>

            </table>

        </div>
        </div>
<Create
            v-if="showCreateModal"
            @close="closeCreateModal"
            @saved="requestSaved"
        />
        <Approval
    :visible="showApprovalModal"
    :time-request="selectedTimeRequest"
    @close="closeApprovalModal"
    @updated="approvalUpdated"
/>
    </div>

</template>


<script>

import axios from "axios";
import { API_BASE_URL } from "@/config";
import { useAuthStore } from "@/store/auth";
import Create from "./Create.vue";
import Approval from "./Approval.vue";

export default {

    data() {
        const authStore = useAuthStore();
        return {
            nameId: authStore.name_id,
            timeRequests: [],
            loading: false,
            showCreateModal: false,
            showApprovalModal: false,
            selectedTimeRequest: null,
            options: ['Pending', 'Done', 'Me'],
            selectedStatus: 'Pending',
        }

    },
    components: {
        Create,
        Approval
    },

    mounted() {

        this.loadTimeRequests()

    },
    watch: {
        selectedStatus() {
            this.loadTimeRequests(true); // Pass true to reset on status change
        },
    },

    methods: {
        handleScroll() {
  const container = this.$refs.scrollContainer;
  if (container.scrollTop + container.clientHeight >= container.scrollHeight - 100) {
    console.log("scroll")
    // Near bottom, load more
    this.loadTimeRequests();
  }
},
loadTimeRequests (reset = false) {
    if (reset) {
    this.timeRequests = []; // Clear the array only when status changes
  }
        this.loading = true
        const statusMap = {
            Pending: 'pending',
            Done: 'done',
            Me: 'me',
        };
        const status = statusMap[this.selectedStatus] ?? 'pending';

        const offset =this.timeRequests.length;

        axios.get(
            `${API_BASE_URL}/time-requests`,{
                params: {
                    name_id: this.nameId,
                    status: status,
                    offset: offset,
                    limit: 10,
                },
            }
        )
        .then(response => {
        const existingIds = new Set(this.timeRequests.map(item => item.id));
    
        // Filter out duplicates
        const uniqueNewData = response.data.filter(item => !existingIds.has(item.id));
    
        // Append only unique items
        this.timeRequests = [...this.timeRequests, ...uniqueNewData]


            if (
                this.showApprovalModal &&
                this.selectedTimeRequest
            ) {

                const refreshedRequest =
                    this.timeRequests.find(
                        request =>
                            request.id ===
                            this.selectedTimeRequest.id
                    )

                if (refreshedRequest) {

                    this.selectedTimeRequest =
                        refreshedRequest

                }

            }

        })
        .catch(error => {

            console.error(
                'Error loading time requests:',
                error
            )

        })
        .finally(() => {

            this.loading = false

        })

    },


    approvalUpdated() {

        this.loadTimeRequests(true)

    },


        addRequest() {

            this.showCreateModal = true

        },


        closeCreateModal() {

            this.showCreateModal = false

        },


        requestSaved() {

            this.showCreateModal = false

            this.loadTimeRequests()

        },


        approveRequest(request) {

    this.selectedTimeRequest = request

    this.showApprovalModal = true

},
closeApprovalModal() {

    this.showApprovalModal = false

    this.selectedTimeRequest = null

},

    }

}

</script>


<style scoped>

.timerequest_container {
    padding: 30px;
}

.timerequest_header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
}

.timerequest_header h2 {
    margin: 0;
    font-size: 24px;
}

.timerequest_button {
    padding: 10px 16px;
    border: none;
    border-radius: 6px;
    background: #2563eb;
    color: white;
    cursor: pointer;
    font-size: 14px;
}

.timerequest_button:hover {
    background: #1d4ed8;
}

.timerequest_table_container {
    width: 100%;
    overflow-x: auto;
    background: white;
    border: 1px solid #ddd;
    border-radius: 8px;
}

.timerequest_table {
    width: 100%;
    border-collapse: collapse;
}

.timerequest_table th {
    padding: 12px 15px;
    background: #f5f5f5;
    border-bottom: 1px solid #ddd;
    text-align: left;
    font-size: 14px;
}

.timerequest_table td {
    padding: 12px 15px;
    border-bottom: 1px solid #eee;
    font-size: 14px;
}

.timerequest_table tbody tr:hover {
    background: #fafafa;
}

.timerequest_status {
    display: inline-block;
    padding: 4px 9px;
    border-radius: 12px;
    font-size: 12px;
    font-weight: 600;
}

.timerequest_status.pending {
    background: #fff3cd;
    color: #856404;
}

.timerequest_status.approved {
    background: #d4edda;
    color: #155724;
}

.timerequest_status.rejected {
    background: #f8d7da;
    color: #721c24;
}

.timerequest_status.partially_approved {
    background: #cfe2ff;
    color: #084298;
}

.timerequest_view_button {
    padding: 7px 12px;
    border: 1px solid #2563eb;
    border-radius: 5px;
    background: white;
    color: #2563eb;
    cursor: pointer;
}

.timerequest_view_button:hover {
    background: #2563eb;
    color: white;
}

.timerequest_empty {
    padding: 30px !important;
    text-align: center;
    color: #888;
}

</style>
