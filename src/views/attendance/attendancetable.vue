<template>

    <Attendance style="margin-top: 10px;"></Attendance>
    <div class="attendance-log-container">

        <!-- DATE PICKER -->
        <div class="attendance-log-date-row">

            <button
                type="button"
                class="attendance-log-dtr-button"
                @click="$router.push('/timerequest')"
            >
                DTR / Time Request
            </button>
            <div class="attendance-log-date-picker">

                <span class="attendance-log-calendar-icon">
                    <i class="fas fa-calendar-alt"></i>
                </span>

                <div class="attendance-log-date-content">

                    <label>
                        ATTENDANCE DATE
                    </label>

                    <input
                        type="date"
                        v-model="selectedDate"
                        @change="dateChanged"
                    />

                </div>

                <button
                    v-if="selectedDate"
                    type="button"
                    class="attendance-log-clear-button"
                    @click="clearDate"
                    title="Clear date"
                >
                    <i class="fas fa-times"></i>
                </button>

            </div>

        </div>

    <div class="outer" >
      
        <!-- TABLE -->
        <div
            class="scrollable-table"
            @scroll.passive="handleScroll"
            ref="scrollContainer"
            style="height: 40vh;"
        >

            <table>

                <thead>

                    <tr>

                        <th class="attendance-log-date-column">
                            DATE
                        </th>

                        <th>
                            AM IN
                        </th>

                        <th>
                            AM OUT
                        </th>

                        <th>
                            PM IN
                        </th>

                        <th>
                            PM OUT
                        </th>

                        <th class="attendance-log-ot-header">
                            OT IN
                        </th>

                        <th class="attendance-log-ot-header">
                            OT OUT
                        </th>

                    </tr>

                </thead>


                <tbody>

                    <!-- INITIAL LOADING -->
                    <tr
                        v-if="
                            loading &&
                            attendance.length === 0
                        "
                    >

                        <td
                            colspan="7"
                            class="attendance-log-loading-cell"
                        >

                            <div
                                class="attendance-log-loader"
                            ></div>

                            <span>
                                Loading attendance...
                            </span>

                        </td>

                    </tr>


                    <!-- EMPTY -->
                    <tr
                        v-else-if="
                            !loading &&
                            attendance.length === 0
                        "
                    >

                        <td
                            colspan="7"
                            class="attendance-log-empty-cell"
                        >

                            <i class="fas fa-calendar-check"></i>

                            <span>
                                No attendance records found
                            </span>

                        </td>

                    </tr>


                    <!-- ATTENDANCE -->
                    <template v-else>

                        <tr
                            v-for="(record, index) in attendance"
                            :key="
                                record.date_value +
                                '-' +
                                index
                            "
                            class="attendance-log-row"
                        >

                            <!-- DATE -->
                            <td
                                class="attendance-log-date-cell"
                            >

                                <div
                                    class="attendance-log-date"
                                >
                                    {{ record.date }}
                                </div>

                                <!-- <div
                                    class="attendance-log-date-value"
                                >
                                    {{ record.date_value }}
                                </div> -->

                            </td>


                            <!-- AM IN -->
                            <td>

                                <span
                                    v-if="record.amin"
                                    class="attendance-log-time"
                                >
                                    {{ record.amin }}
                                </span>

                                <span
                                    v-else
                                    class="attendance-log-empty-time"
                                >
                                    —
                                </span>

                            </td>


                            <!-- AM OUT -->
                            <td>

                                <span
                                    v-if="record.amout"
                                    class="attendance-log-time"
                                >
                                    {{ record.amout }}
                                </span>

                                <span
                                    v-else
                                    class="attendance-log-empty-time"
                                >
                                    —
                                </span>

                            </td>


                            <!-- PM IN -->
                            <td>

                                <span
                                    v-if="record.pmin"
                                    class="attendance-log-time"
                                >
                                    {{ record.pmin }}
                                </span>

                                <span
                                    v-else
                                    class="attendance-log-empty-time"
                                >
                                    —
                                </span>

                            </td>


                            <!-- PM OUT -->
                            <td>

                                <span
                                    v-if="record.pmout"
                                    class="attendance-log-time"
                                >
                                    {{ record.pmout }}
                                </span>

                                <span
                                    v-else
                                    class="attendance-log-empty-time"
                                >
                                    —
                                </span>

                            </td>


                            <!-- OT IN -->
                            <td>

                                <span
                                    v-if="record.otin"
                                    class="attendance-log-time attendance-log-overtime"
                                >
                                    {{ record.otin }}
                                </span>

                                <span
                                    v-else
                                    class="attendance-log-empty-time"
                                >
                                    —
                                </span>

                            </td>


                            <!-- OT OUT -->
                            <td>

                                <span
                                    v-if="record.otout"
                                    class="attendance-log-time attendance-log-overtime"
                                >
                                    {{ record.otout }}
                                </span>

                                <span
                                    v-else
                                    class="attendance-log-empty-time"
                                >
                                    —
                                </span>

                            </td>

                        </tr>


                        <!-- LAZY LOADING -->
                        <tr
                            v-if="
                                loading &&
                                attendance.length > 0
                            "
                        >

                            <td
                                colspan="7"
                                class="attendance-log-loading-more"
                            >

                                <div
                                    class="attendance-log-small-loader"
                                ></div>

                                Loading more records...

                            </td>

                        </tr>


                        <!-- END -->
                        <tr
                            v-if="
                                !loading &&
                                !hasMore &&
                                attendance.length > 0
                            "
                        >

                            <td
                                colspan="7"
                                class="attendance-log-end-cell"
                            >

                                <span></span>

                                <small>
                                    End of attendance records
                                </small>

                                <span></span>

                            </td>

                        </tr>

                    </template>

                </tbody>

            </table>

        </div>
    </div>
    </div>
    
</template>


<script>
import axios from "axios";
import Attendance from "./attendance.vue";
import { API_BASE_URL } from "../../config";
import { useAuthStore } from "../../store/auth";

export default {
    components: {
        Attendance,
    },
    name: "AttendanceTable",

    data() {

        const authStore = useAuthStore();

        return {

            // =================================================
            // AUTH
            // =================================================
            nameId: authStore.name_id,


            // =================================================
            // ATTENDANCE
            // =================================================
            attendance: [],


            // =================================================
            // DATE PICKER
            // =================================================
            selectedDate: "",


            // =================================================
            // LAZY LOADING
            // =================================================
            limit: 12,

            offset: 0,

            totalRecords: 0,

            hasMore: true,

            loading: false,

            requestInProgress: false

        };

    },


    mounted() {

        this.getAttendance(true);

    },


    methods: {

        // =====================================================
        // GET ATTENDANCE
        // =====================================================
        async getAttendance(reset = false) {

            // Prevent duplicate requests
            if (this.requestInProgress) {
                return;
            }


            // Nothing else to load
            if (!reset && !this.hasMore) {
                return;
            }


            this.requestInProgress = true;

            this.loading = true;


            try {

                // =============================================
                // RESET
                // =============================================
                if (reset) {

                    this.offset = 0;

                    this.attendance = [];

                    this.totalRecords = 0;

                    this.hasMore = true;

                }


                // =============================================
                // URL
                // =============================================
                let url =
                    `${API_BASE_URL}/dtr-table/` +
                    `${this.nameId}/` +
                    `${this.limit}/` +
                    `${this.offset}`;


                // =============================================
                // OPTIONAL DATE
                // =============================================
                if (this.selectedDate) {

                    url +=
                        `?date=${encodeURIComponent(
                            this.selectedDate
                        )}`;

                }


                // =============================================
                // REQUEST
                // =============================================
                const response =
                    await axios.get(url);


                const records =
                    response.data.data || [];


                // =============================================
                // TOTAL
                // =============================================
                this.totalRecords =
                    response.data.count || 0;


                // =============================================
                // APPEND
                // =============================================
                this.attendance = [
                    ...this.attendance,
                    ...records
                ];


                // =============================================
                // UPDATE OFFSET
                // =============================================
                this.offset += records.length;


                // =============================================
                // CHECK IF MORE
                // =============================================
                if (
                    records.length < this.limit ||
                    this.attendance.length >=
                    this.totalRecords
                ) {

                    this.hasMore = false;

                }


            } catch (error) {

                console.error(
                    "Failed to load attendance:",
                    error
                );

            } finally {

                this.loading = false;

                this.requestInProgress = false;

            }

        },


        // =====================================================
        // DATE CHANGED
        // =====================================================
        dateChanged() {

            this.getAttendance(true);

        },


        // =====================================================
        // CLEAR DATE
        // =====================================================
        clearDate() {

            this.selectedDate = "";

            this.getAttendance(true);

        },


        // =====================================================
        // INFINITE SCROLL
        // =====================================================
        handleScroll() {
      const container = this.$refs.scrollContainer;
      if (
        container.scrollTop + container.clientHeight >=
        container.scrollHeight - 100
      ) {
        console.log("scroll");
        // Near bottom, load more
        this.getAttendance();
      }
    },

    }

};
</script>


<style scoped>

/* ============================================================
   CONTAINER
============================================================ */

.attendance-log-container {

    width: 100%;

    min-height: 0;

    padding: 24px 28px;

    box-sizing: border-box;

    background: #ffffff;

    color: #222222;
    

}


/* ============================================================
   DATE PICKER
============================================================ */

.attendance-log-date-row {

    width: 100%;

    display: flex;

    justify-content: space-evenly;

    margin-bottom: 16px;

}


.attendance-log-date-picker {

    width: 250px;

    height: 50px;

    display: flex;

    align-items: center;

    background: #ffffff;

    border: 1px solid #dedede;

    border-radius: 4px;

    box-shadow:
        0 4px 16px rgba(0, 0, 0, 0.045);

    transition:
        border-color 0.2s ease,
        box-shadow 0.2s ease;

}


.attendance-log-date-picker:focus-within {

    border-color: #c5a13a;

    box-shadow:
        0 4px 18px rgba(197, 161, 58, 0.13);

}


.attendance-log-calendar-icon {

    width: 44px;

    display: flex;

    align-items: center;

    justify-content: center;

    color: #b28b20;

    font-size: 13px;

}


.attendance-log-date-content {

    flex: 1;

    min-width: 0;

}


.attendance-log-date-content label {

    display: block;

    margin-bottom: 2px;

    color: #999999;

    font-size: 8px;

    font-weight: 700;

    letter-spacing: 1.4px;

}


.attendance-log-date-content input {

    width: 100%;

    padding: 0;

    border: 0;

    outline: 0;

    background: transparent;

    color: #282828;

    font-size: 13px;

    font-weight: 500;

    color-scheme: light;

}


.attendance-log-clear-button {

    width: 35px;

    height: 35px;

    margin-right: 5px;

    border: 0;

    background: transparent;

    color: #aaaaaa;

    cursor: pointer;

}


.attendance-log-clear-button:hover {

    color: #b28b20;

}


/* ============================================================
   TABLE WRAPPER
============================================================ */

.attendance-log-table-wrapper {

    width: 100%;

    height: calc(100vh - 115px);

    min-height: 350px;


    background: #ffffff;

    border: 1px solid #dedede;

    border-radius: 4px;

    box-shadow:
        0 10px 35px rgba(0, 0, 0, 0.055);

}


/* ============================================================
   SCROLLBAR
============================================================ */

.attendance-log-table-wrapper::-webkit-scrollbar {

    width: 7px;

    height: 7px;

}


.attendance-log-table-wrapper::-webkit-scrollbar-track {

    background: #f7f7f7;

}


.attendance-log-table-wrapper::-webkit-scrollbar-thumb {

    background: #d4bd78;

    border-radius: 10px;

}


.attendance-log-table-wrapper::-webkit-scrollbar-thumb:hover {

    background: #b28b20;

}


/* ============================================================
   TABLE
============================================================ */

.attendance-log-table {

    width: 100%;

    min-width: 950px;

    border-collapse: separate;

    border-spacing: 0;

}


/* ============================================================
   HEADER
============================================================ */

.attendance-log-table thead {

    position: sticky;

    top: 0;

    z-index: 20;

}


.attendance-log-table th {

    height: 48px;

    padding: 0 22px;

    background: #fafafa;

    border-bottom: 1px solid #d6d6d6;

    color: #777777;

    font-size: 9px;

    font-weight: 700;

    letter-spacing: 1.6px;

    text-align: center;

    white-space: nowrap;

}


.attendance-log-table th:first-child {

    border-left: 3px solid #c5a13a;

}


.attendance-log-table th.attendance-log-date-column {

    text-align: left;

}


.attendance-log-table th.attendance-log-ot-header {

    color: #aa841c;

}


/* ============================================================
   ROW
============================================================ */

.attendance-log-row {

    height: 65px;

    transition:
        background-color 0.15s ease;

}


.attendance-log-row:hover {

    background: #fffdf6;

}


/* ============================================================
   CELLS
============================================================ */

.attendance-log-table td {

    padding: 12px 22px;

    border-bottom: 1px solid #eeeeee;

    text-align: center;

    font-size: 13px;

    white-space: nowrap;

}


.attendance-log-row:last-child td {

    border-bottom: 0;

}
.attendance-log-dtr-button {
    background-color: #b39200;
    color: #fff;
    border: none;
    border-radius: 5px;
    padding: 8px 15px;
    cursor: pointer;
    font-weight: 600;
    margin-top: -0px;
}

.attendance-log-dtr-button:hover {
    background-color: #5e4e08;
}

/* ============================================================
   DATE
============================================================ */

.attendance-log-date-cell {

    text-align: left !important;

    border-left: 3px solid transparent;

}


.attendance-log-row:hover
.attendance-log-date-cell {

    border-left-color: #c5a13a;

}


.attendance-log-date {

    color: #252525;

    
    font-size: 14px;

    font-weight: 500;

}


.attendance-log-date-value {

    margin-top: 4px;

    color: #a1a1a1;

   

    font-size: 9px;

}


/* ============================================================
   TIME
============================================================ */

.attendance-log-time {

    display: block;

}


/* ============================================================
   OVERTIME
============================================================ */

.attendance-log-overtime {

    background: #fffaf0;

    border-color: #e5d39c;

    color: #98751a;

}


/* ============================================================
   EMPTY TIME
============================================================ */

.attendance-log-empty-time {

    color: #c7c7c7;

    font-size: 17px;

}


/* ============================================================
   INITIAL LOADING
============================================================ */

.attendance-log-loading-cell {

    height: 300px;

    color: #999999;

    font-size: 12px;

}


.attendance-log-loading-cell span {

    display: block;

    margin-top: 14px;

}


/* ============================================================
   LOADER
============================================================ */

.attendance-log-loader,
.attendance-log-small-loader {

    border-radius: 50%;

    border-style: solid;

    border-color: #e8e8e8;

    border-top-color: #c5a13a;

    animation:
        attendance-log-spin 0.8s linear infinite;

}


.attendance-log-loader {

    width: 28px;

    height: 28px;

    border-width: 2px;

    margin: 0 auto;

}


.attendance-log-small-loader {

    display: inline-block;

    width: 14px;

    height: 14px;

    border-width: 2px;

    margin-right: 8px;

    vertical-align: middle;

}


@keyframes attendance-log-spin {

    to {
        transform: rotate(360deg);
    }

}


/* ============================================================
   LOADING MORE
============================================================ */

.attendance-log-loading-more {

    height: 52px;

    color: #999999;

    font-size: 10px;

    letter-spacing: 0.3px;

}


/* ============================================================
   EMPTY
============================================================ */

.attendance-log-empty-cell {

    height: 300px;

    color: #999999;

    font-size: 12px;

}


.attendance-log-empty-cell i {

    display: block;

    margin-bottom: 12px;

    color: #c5a13a;

    font-size: 24px;

}


/* ============================================================
   END
============================================================ */

.attendance-log-end-cell {

    height: 52px;

    color: #b0b0b0;

}


.attendance-log-end-cell span {

    display: inline-block;

    width: 65px;

    height: 1px;

    margin: 0 14px;

    background: #e4e4e4;

    vertical-align: middle;

}


.attendance-log-end-cell small {

    font-size: 8px;

    font-weight: 600;

    letter-spacing: 1px;

    text-transform: uppercase;

}


/* ============================================================
   RESPONSIVE
============================================================ */

@media (max-width: 768px) {

    .attendance-log-container {

        padding: 16px;

    }


    .attendance-log-date-row {

        justify-content: stretch;

    }


    .attendance-log-date-picker {

        width: 100%;

    }


    .attendance-log-table-wrapper {

        height: calc(100vh - 100px);

    }

}

</style>
