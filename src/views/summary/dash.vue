<template>
    <div class="employee-summary">

        <!-- HEADER -->
        <div class="summary-header">
            <div>
                <div class="eyebrow">ATTENDANCE ANALYTICS</div>

                <h1>Employee Summary</h1>

                <p>
                    Attendance, leave benefits, pass slips and time
                    adjustments for the selected period.
                </p>
            </div>

            <div class="period-selector">

    <span class="period-label">
        PERIOD
    </span>

    <select
        v-model="selectedPeriod"
        class="period-select"
    >
        <option
            v-for="period in availablePeriods"
            :key="`${period.year}-${period.month}`"
            :value="`${period.year}-${String(period.month).padStart(2, '0')}`"
        >
            {{ period.label }}
        </option>
    </select>
    <!-- CUTOFF -->
<select v-model="selectedCutoff" @change="fetchSummary">
    <option value="all">All Cutoffs</option>
    <option value="first">First Cutoff (1-15)</option>
    <option value="second">Second Cutoff (16-End)</option>
</select>

<!-- EMPLOYEE STATUS -->
<select v-model="selectedStatus" @change="fetchSummary">
    <option value="all">All Employees</option>
    <option value="0">COS</option>
    <option value="1">Regular</option>
    <option value="2">Others</option>
</select>

</div>
        </div>


        <!-- LOADING -->
        <div
            v-if="loading"
            class="state-card"
        >
            <div class="loader"></div>
            <span>Loading employee summary...</span>
        </div>


        <!-- ERROR -->
        <div
            v-else-if="error"
            class="state-card error-state"
        >
            <div class="state-icon">!</div>

            <div>
                <strong>Unable to load summary</strong>
                <p>{{ error }}</p>
            </div>

            <button
                class="retry-button"
                @click="fetchSummary"
            >
                Retry
            </button>
        </div>


        <template v-else>

            <!-- KPI CARDS -->
            <div class="stats-grid">

                <div class="stat-card">
                    <div class="stat-top">
                        <span>EMPLOYEES</span>
                        <span class="stat-dot gold"></span>
                    </div>

                    <div class="stat-value">
                        {{ employees.length }}
                    </div>

                    <div class="stat-caption">
                        Active employees
                    </div>
                </div>


                <div class="stat-card">
                    <div class="stat-top">
                        <span>PASS SLIPS</span>
                        <span class="stat-dot"></span>
                    </div>

                    <div class="stat-value">
                        {{ formatMinutes(totalPassSlip) }}
                    </div>

                    <div class="stat-caption">
                        Total minutes
                    </div>
                </div>


                <div class="stat-card">
                    <div class="stat-top">
                        <span>TARDINESS</span>
                        <span class="stat-dot"></span>
                    </div>

                    <div class="stat-value">
                        {{ formatMinutes(totalTardiness) }}
                    </div>

                    <div class="stat-caption">
                        Total minutes
                    </div>
                </div>


                <div class="stat-card">
                    <div class="stat-top">
                        <span>UNDERTIME</span>
                        <span class="stat-dot"></span>
                    </div>

                    <div class="stat-value">
                        {{ formatMinutes(totalUndertime) }}
                    </div>

                    <div class="stat-caption">
                        Total minutes
                    </div>
                </div>


                <div class="stat-card highlight-card">
                    <div class="stat-top">
                        <span>LEAVE BENEFIT</span>
                        <span class="stat-dot gold"></span>
                    </div>

                    <div class="stat-value">
                        {{ formatMinutes(totalLeaveBenefit) }}
                    </div>

                    <div class="stat-caption">
                        Covered minutes
                    </div>
                </div>

            </div>


            <!-- TOOLBAR -->
            <div class="toolbar">

                <div class="search-box">
                    <span class="search-icon">⌕</span>

                    <input
                        v-model="search"
                        type="text"
                        placeholder="Search employee..."
                    />

                    <button
                        v-if="search"
                        class="clear-search"
                        @click="search = ''"
                    >
                        ×
                    </button>
                </div>


                <div class="toolbar-right">

                    <select v-model="sortBy">
                        <option value="name">
                            Sort by Name
                        </option>

                        <option value="tardiness">
                            Sort by Tardiness
                        </option>

                        <option value="undertime">
                            Sort by Undertime
                        </option>

                        <option value="absent">
                            Sort by Absence
                        </option>

                        <option value="leave_benefit">
                            Sort by Leave Benefit
                        </option>
                    </select>


                    <button
                        class="sort-button"
                        @click="sortDirection *= -1"
                    >
                        {{ sortDirection === 1 ? '↑' : '↓' }}
                    </button>

                </div>

            </div>


            <!-- TABLE CARD -->
            <div class="table-card">

                <div class="table-heading">

                    <div>
                        <span class="table-eyebrow">
                            EMPLOYEE LEDGER
                        </span>

                        <h2>
                            Attendance Breakdown
                        </h2>
                    </div>

                    <div class="record-count">
                        {{ filteredEmployees.length }}
                        <span>records</span>
                    </div>

                </div>


                <div class="table-wrapper">

                    <table>

                        <thead>
                            <tr>

                                <th class="employee-column">
                                    Employee
                                </th>

                                <th>
                                    OB Pass Slip
                                </th>
                                <th>
                                    Pass Slip
                                </th>

                                <th>
                                    Tardiness
                                </th>

                                <th>
                                    Undertime
                                </th>

                                <th>
                                    Absent
                                </th>

                                <th class="benefit-column">
                                    Leave Benefit
                                </th>

                            </tr>
                        </thead>


                        <tbody>

                            <tr
                                v-for="employee in filteredEmployees"
                                :key="employee.name_id"
                            >

                                <!-- EMPLOYEE -->
                                <td class="employee-cell">

                                    <div class="employee-avatar">
                                        {{ initials(employee.name) }}
                                    </div>

                                    <div class="employee-info">

                                        <strong>
                                            {{ employee.name }}
                                        </strong>

                                        <span>
                                            ID #{{ employee.name_id }}
                                        </span>

                                    </div>

                                </td>


                                <!-- OB PASS SLIP -->
                                <td>
                                    <span
                                        :class="[
                                            'metric',
                                            employee.obpassslip > 0
                                                ? 'has-value'
                                                : 'zero'
                                        ]"
                                    >
                                        {{ formatMinutes(employee.obpassslip) }}
                                        ({{ employee.obpassslipfrequency }})
                                    </span>
                                </td>
                                <!-- PASS SLIP -->
                                <td>
                                    <span
                                        :class="[
                                            'metric',
                                            employee.passslip > 0
                                                ? 'has-value'
                                                : 'zero'
                                        ]"
                                    >
                                        {{ formatMinutes(employee.passslip) }}
                                        ({{ employee.passslipfrequency }})
                                    </span>
                                </td>


                                <!-- TARDINESS -->
                                <td>
                                    <span
                                        :class="[
                                            'metric',
                                            employee.tardiness > 0
                                                ? 'has-value'
                                                : 'zero'
                                        ]"
                                    >
                                        {{ formatMinutes(employee.tardiness) }}
                                        ({{ employee.tardinessfrequency }})
                                    </span>
                                </td>


                                <!-- UNDERTIME -->
                                <td>
                                    <span
                                        :class="[
                                            'metric',
                                            employee.undertime > 0
                                                ? 'has-value'
                                                : 'zero'
                                        ]"
                                    >
                                        {{ formatMinutes(employee.undertime) }}
                                        ({{ employee.undertimefrequency }})
                                    </span>
                                </td>


                                <!-- ABSENT -->
                                <td>
                                    <span
                                        :class="[
                                            'metric',
                                            employee.absent > 0
                                                ? 'danger'
                                                : 'zero'
                                        ]"
                                    >
                                        {{ formatMinutes(employee.absent) }}
                                        ({{ employee.absentfrequency }})
                                    </span>
                                </td>


                                <!-- LEAVE BENEFIT -->
                                <td>

                                    <div
                                        v-if="employee.leave_benefit > 0"
                                        class="benefit-value"
                                    >
                                        <span class="benefit-bar"></span>

                                        <strong>
                                            {{
                                                formatMinutes(
                                                    employee.leave_benefit
                                                )
                                            }}
                                            ({{ employee.leave_days }})
                                        </strong>

                                        <small>covered</small>
                                    </div>

                                    <span
                                        v-else
                                        class="zero"
                                    >
                                        —
                                    </span>

                                </td>

                            </tr>


                            <!-- EMPTY -->
                            <tr
                                v-if="filteredEmployees.length === 0"
                            >
                                <td
                                    colspan="6"
                                    class="empty-state"
                                >

                                    <div class="empty-icon">
                                        ◌
                                    </div>

                                    <strong>
                                        No employees found
                                    </strong>

                                    <span>
                                        Try changing your search.
                                    </span>

                                </td>
                            </tr>

                        </tbody>

                    </table>

                </div>


                <!-- TABLE FOOTER -->
                <div class="table-footer">

                    <span>
                        Showing
                        <strong>
                            {{ filteredEmployees.length }}
                        </strong>
                        of
                        <strong>
                            {{ employees.length }}
                        </strong>
                        employees
                    </span>

                    <span class="footer-note">
                        All values are in minutes
                    </span>

                </div>

            </div>

        </template>

    </div>
</template>


<script>
import { API_BASE_URL } from '@/config';

export default {

    name: 'EmployeeSummary',


    data() {
        const now = new Date();
        return {
            selectedCutoff: 'all',
            selectedStatus: 'all',
            employees: [],

            loading: false,

            error: null,

            search: '',

            sortBy: 'name',

            sortDirection: 1,

            month: now.getMonth() + 1,
            year: now.getFullYear(),

        };
    },


    computed: {

        availablePeriods() {

        const periods = [];

        const now = new Date();

        /*
        |--------------------------------------------------------------------------
        | Current month
        |--------------------------------------------------------------------------
        */

        const currentMonth =
            new Date(
                now.getFullYear(),
                now.getMonth(),
                1
            );

        /*
        |--------------------------------------------------------------------------
        | 12 months including current month
        |--------------------------------------------------------------------------
        |
        | Example:
        |
        | Current = August 2026
        |
        | August 2026
        | July 2026
        | June 2026
        | ...
        | September 2025
        |
        */

        for (let i = 0; i < 12; i++) {

            const date =
                new Date(
                    currentMonth.getFullYear(),
                    currentMonth.getMonth() - i,
                    1
                );

            periods.push({
                month: date.getMonth() + 1,
                year: date.getFullYear(),
                label: date.toLocaleString(
                    'en-US',
                    {
                        month: 'long',
                        year: 'numeric'
                    }
                )
            });
        }

        return periods;
    },


    selectedPeriod: {

        get() {

            return `${this.year}-${String(
                this.month
            ).padStart(2, '0')}`;

        },

        set(value) {

            const [
                year,
                month
            ] = value.split('-');

            this.year =
                Number(year);

            this.month =
                Number(month);

            this.fetchSummary();
        }
    },


    monthName() {

        const months = [
            'January',
            'February',
            'March',
            'April',
            'May',
            'June',
            'July',
            'August',
            'September',
            'October',
            'November',
            'December'
        ];

        return months[this.month - 1];
    },


        filteredEmployees() {

            let records = [...this.employees];


            /*
            |--------------------------------------------------------------------------
            | SEARCH
            |--------------------------------------------------------------------------
            */

            if (this.search.trim()) {

                const search =
                    this.search
                        .toLowerCase()
                        .trim();

                records = records.filter(
                    employee =>
                        employee.name
                            .toLowerCase()
                            .includes(search) ||

                        String(employee.name_id)
                            .includes(search)
                );
            }


            /*
            |--------------------------------------------------------------------------
            | SORT
            |--------------------------------------------------------------------------
            */

            records.sort(
                (a, b) => {

                    let first =
                        a[this.sortBy];

                    let second =
                        b[this.sortBy];


                    if (this.sortBy === 'name') {

                        first =
                            String(first)
                                .toLowerCase();

                        second =
                            String(second)
                                .toLowerCase();

                        return (
                            first.localeCompare(second)
                        ) *
                            this.sortDirection;
                    }


                    first =
                        Number(first || 0);

                    second =
                        Number(second || 0);

                    return (
                        first - second
                    ) *
                        this.sortDirection;
                }
            );


            return records;
        },


        totalPassSlip() {

            return this.employees.reduce(
                (total, employee) =>
                    total +
                    Number(employee.passslip || 0),
                0
            );
        },


        totalTardiness() {

            return this.employees.reduce(
                (total, employee) =>
                    total +
                    Number(employee.tardiness || 0),
                0
            );
        },


        totalUndertime() {

            return this.employees.reduce(
                (total, employee) =>
                    total +
                    Number(employee.undertime || 0),
                0
            );
        },


        totalAbsent() {

            return this.employees.reduce(
                (total, employee) =>
                    total +
                    Number(employee.absent || 0),
                0
            );
        },


        totalLeaveBenefit() {

            return this.employees.reduce(
                (total, employee) =>
                    total +
                    Number(employee.leave_benefit || 0),
                0
            );
        },

    },


    mounted() {

        this.fetchSummary();

    },


    methods: {

        async fetchSummary() {

            this.loading = true;

            this.error = null;


            try {

                const url =
    `${API_BASE_URL}/summary/${this.month}/${this.year}/${this.selectedCutoff}/${this.selectedStatus}`;


                const response =
                    await fetch(url);


                if (!response.ok) {

                    throw new Error(
                        `Server returned ${response.status}`
                    );
                }


                const data =
                    await response.json();


                /*
                |--------------------------------------------------------------------------
                | API RETURNS ARRAY DIRECTLY
                |--------------------------------------------------------------------------
                */

                this.employees =
                    Array.isArray(data)
                        ? data
                        : (
                            data.data || []
                        );


            } catch (error) {

                console.error(
                    'Employee summary error:',
                    error
                );

                this.error =
                    error.message ||
                    'Something went wrong while loading the summary.';


            } finally {

                this.loading = false;

            }

        },


        initials(name) {

            if (!name) {
                return '?';
            }


            const parts =
                name
                    .trim()
                    .split(/\s+/);


            if (parts.length === 1) {

                return parts[0]
                    .substring(0, 2)
                    .toUpperCase();

            }


            return (
                parts[0][0] +
                parts[parts.length - 1][0]
            ).toUpperCase();

        },


        formatMinutes(value) {

            const minutes =
                Number(value || 0);


            if (!minutes) {
                return '0 min';
            }


            const hours =
                Math.floor(
                    minutes / 60
                );


            const remaining =
                minutes % 60;


            if (!hours) {
                return `${remaining} min`;
            }


            if (!remaining) {
                return `${hours}h`;
            }


            return `${hours}h ${remaining}m`;

        },

    },

};
</script>


<style scoped>

.employee-summary {
    min-height: 100vh;
    background: #ffffff;
    color: #111111;
    padding: 40px;
    font-family:
        Inter,
        -apple-system,
        BlinkMacSystemFont,
        "Segoe UI",
        sans-serif;
}


/*
|--------------------------------------------------------------------------
| HEADER
|--------------------------------------------------------------------------
*/

.summary-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 30px;
    margin-bottom: 35px;
}

.eyebrow,
.table-eyebrow {
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 2px;
    color: #9b7218;
    margin-bottom: 8px;
}

.summary-header h1 {
    margin: 0;
    font-size: 36px;
    line-height: 1.1;
    font-weight: 800;
    letter-spacing: -1.5px;
    color: #111111;
}

.summary-header p {
    margin: 10px 0 0;
    color: #666666;
    font-size: 14px;
}

.period-badge {
    min-width: 145px;
    padding: 16px 20px;
    background: #111111;
    color: white;
    border-radius: 14px;
    text-align: right;
    box-shadow: 0 8px 25px rgba(0, 0, 0, .08);
}

.period-label {
    display: block;
    color: #d4a62a;
    font-size: 9px;
    font-weight: 800;
    letter-spacing: 2px;
    margin-bottom: 4px;
}

.period-badge strong {
    font-size: 15px;
}


/*
|--------------------------------------------------------------------------
| STATS
|--------------------------------------------------------------------------
*/

.stats-grid {
    display: grid;
    grid-template-columns:
        repeat(5, minmax(0, 1fr));
    gap: 14px;
    margin-bottom: 28px;
}

.stat-card {
    position: relative;
    overflow: hidden;
    padding: 20px;
    min-height: 130px;
    background: #ffffff;
    border: 1px solid #e9e9e9;
    border-radius: 16px;
    box-shadow:
        0 4px 18px rgba(0, 0, 0, .035);
}

.stat-card::after {
    content: "";
    position: absolute;
    right: -25px;
    bottom: -35px;
    width: 90px;
    height: 90px;
    border-radius: 50%;
    background:
        linear-gradient(
            135deg,
            #f6d365,
            #b8860b
        );
    opacity: .08;
}

.highlight-card {
    border-color: #d9b449;
}

.stat-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    color: #777777;
    font-size: 9px;
    font-weight: 800;
    letter-spacing: 1.5px;
}

.stat-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #111111;
}

.stat-dot.gold {
    background:
        linear-gradient(
            135deg,
            #f6d365,
            #b8860b
        );
}

.stat-value {
    margin-top: 17px;
    font-size: 25px;
    font-weight: 800;
    letter-spacing: -.7px;
}

.stat-caption {
    margin-top: 4px;
    color: #999999;
    font-size: 11px;
}


/*
|--------------------------------------------------------------------------
| TOOLBAR
|--------------------------------------------------------------------------
*/

.toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 15px;
    margin-bottom: 14px;
}

.search-box {
    position: relative;
    width: 330px;
}

.search-box input {
    width: 100%;
    height: 44px;
    box-sizing: border-box;
    padding:
        0 38px
        0 42px;
    border:
        1px solid #e4e4e4;
    border-radius: 11px;
    outline: none;
    background: #fafafa;
    color: #111111;
    font-size: 13px;
    transition: .2s ease;
}

.search-box input:focus {
    background: white;
    border-color: #c89b27;
    box-shadow:
        0 0 0 3px rgba(200, 155, 39, .1);
}

.search-icon {
    position: absolute;
    left: 16px;
    top: 12px;
    color: #777777;
    font-size: 19px;
}

.clear-search {
    position: absolute;
    right: 10px;
    top: 9px;
    width: 26px;
    height: 26px;
    border: 0;
    background: transparent;
    cursor: pointer;
    color: #777777;
    font-size: 19px;
}

.toolbar-right {
    display: flex;
    gap: 8px;
}

.toolbar select,
.sort-button {
    height: 42px;
    border: 1px solid #e3e3e3;
    border-radius: 10px;
    background: white;
    color: #222222;
    font-size: 12px;
    padding: 0 13px;
    outline: none;
}

.sort-button {
    width: 42px;
    padding: 0;
    cursor: pointer;
    font-size: 17px;
}

.sort-button:hover {
    border-color: #c89b27;
}


/*
|--------------------------------------------------------------------------
| TABLE
|--------------------------------------------------------------------------
*/

.table-card {
    overflow: hidden;
    background: white;
    border:
        1px solid #e8e8e8;
    border-radius: 17px;
    box-shadow:
        0 8px 30px rgba(0, 0, 0, .04);
}

.table-heading {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 22px 24px;
    border-bottom: 1px solid #eeeeee;
}

.table-heading h2 {
    margin: 0;
    font-size: 17px;
    letter-spacing: -.3px;
}

.record-count {
    padding: 7px 12px;
    border-radius: 20px;
    background: #f5f5f5;
    color: #111111;
    font-size: 12px;
    font-weight: 700;
}

.record-count span {
    color: #888888;
    font-weight: 400;
}

.table-wrapper {
    overflow-x: auto;
}

table {
    width: 100%;
    min-width: 900px;
    border-collapse: collapse;
}

thead {
    background: #111111;
    color: white;
}

th {
    padding: 14px 18px;
    text-align: left;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 1px;
    white-space: nowrap;
}

th:not(:first-child) {
    text-align: right;
}

.employee-column {
    width: 38%;
}

.benefit-column {
    background:
        linear-gradient(
            135deg,
            #f6d365,
            #b8860b
        );
    color: #111111;
}

tbody tr {
    border-bottom: 1px solid #eeeeee;
    transition: background .15s ease;
}

tbody tr:hover {
    background: #fffdf6;
}

tbody tr:last-child {
    border-bottom: 0;
}

td {
    padding: 15px 18px;
    font-size: 13px;
}

td:not(:first-child) {
    text-align: right;
}


/*
|--------------------------------------------------------------------------
| EMPLOYEE
|--------------------------------------------------------------------------
*/

.employee-cell {
    display: flex;
    align-items: center;
    gap: 12px;
}

.employee-avatar {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 38px;
    height: 38px;
    border-radius: 11px;
    background:
        linear-gradient(
            135deg,
            #f6d365,
            #b8860b
        );
    color: #111111;
    font-size: 11px;
    font-weight: 900;
}

.employee-info {
    min-width: 0;
    text-align: left;
}

.employee-info strong {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 360px;
    font-size: 13px;
    color: #161616;
}

.employee-info span {
    display: block;
    margin-top: 3px;
    color: #999999;
    font-size: 10px;
}


/*
|--------------------------------------------------------------------------
| METRICS
|--------------------------------------------------------------------------
*/

.metric {
    font-weight: 700;
    white-space: nowrap;
}

.metric.has-value {
    color: #222222;
}

.metric.zero,
.zero {
    color: #b5b5b5;
    font-weight: 500;
}

.metric.danger {
    color: #111111;
}


/*
|--------------------------------------------------------------------------
| BENEFIT
|--------------------------------------------------------------------------
*/

.benefit-value {
    display: inline-flex;
    align-items: center;
    gap: 7px;
}

.benefit-bar {
    width: 5px;
    height: 22px;
    border-radius: 5px;
    background:
        linear-gradient(
            180deg,
            #f6d365,
            #b8860b
        );
}

.benefit-value strong {
    font-weight: 800;
}

.benefit-value small {
    color: #999999;
    font-size: 9px;
}


/*
|--------------------------------------------------------------------------
| FOOTER
|--------------------------------------------------------------------------
*/

.table-footer {
    display: flex;
    justify-content: space-between;
    padding: 15px 22px;
    border-top: 1px solid #eeeeee;
    color: #888888;
    font-size: 11px;
}

.table-footer strong {
    color: #222222;
}

.footer-note {
    color: #aaaaaa;
}


/*
|--------------------------------------------------------------------------
| STATES
|--------------------------------------------------------------------------
*/

.state-card {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    min-height: 220px;
    border:
        1px solid #e8e8e8;
    border-radius: 17px;
    color: #666666;
    background: white;
}

.loader {
    width: 20px;
    height: 20px;
    border:
        2px solid #eeeeee;
    border-top-color: #b8860b;
    border-radius: 50%;
    animation:
        spin .7s linear infinite;
}

@keyframes spin {
    to {
        transform: rotate(360deg);
    }
}

.error-state {
    justify-content: flex-start;
    padding: 25px;
}

.state-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 35px;
    height: 35px;
    border-radius: 50%;
    background: #111111;
    color: #d4a62a;
    font-weight: 900;
}

.error-state p {
    margin: 4px 0 0;
    font-size: 12px;
    color: #999999;
}

.retry-button {
    margin-left: auto;
    padding: 9px 16px;
    border: 0;
    border-radius: 8px;
    background: #111111;
    color: white;
    cursor: pointer;
    font-size: 12px;
    font-weight: 700;
}

.retry-button:hover {
    background:
        linear-gradient(
            135deg,
            #f6d365,
            #b8860b
        );
    color: #111111;
}

.empty-state {
    height: 220px;
    text-align: center !important;
}

.empty-icon {
    font-size: 30px;
    color: #c89b27;
    margin-bottom: 10px;
}

.empty-state strong,
.empty-state span {
    display: block;
}

.empty-state span {
    margin-top: 5px;
    color: #999999;
    font-size: 11px;
}


/*
|--------------------------------------------------------------------------
| RESPONSIVE
|--------------------------------------------------------------------------
*/

@media (max-width: 1200px) {

    .stats-grid {
        grid-template-columns:
            repeat(3, 1fr);
    }

}


@media (max-width: 768px) {

    .employee-summary {
        padding: 22px 15px;
    }

    .summary-header {
        align-items: flex-start;
        flex-direction: column;
    }

    .summary-header h1 {
        font-size: 28px;
    }

    .period-badge {
        width: 100%;
        box-sizing: border-box;
        text-align: left;
    }
    .period-selector {
    min-width: 190px;
    padding: 13px 16px;
    background: #111111;
    border-radius: 14px;
    box-shadow: 0 8px 25px rgba(0, 0, 0, .08);
}

.period-label {
    display: block;
    margin-bottom: 5px;
    color: #d4a62a;
    font-size: 9px;
    font-weight: 800;
    letter-spacing: 2px;
}

.period-select {
    width: 100%;
    border: 0;
    outline: 0;
    appearance: none;
    background: #111111;
    color: #ffffff;
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
}

    .stats-grid {
        grid-template-columns:
            repeat(2, 1fr);
    }

    .toolbar {
        align-items: stretch;
        flex-direction: column;
    }

    .search-box {
        width: 100%;
    }

    .toolbar-right {
        width: 100%;
    }

    .toolbar select {
        flex: 1;
    }

}


@media (max-width: 480px) {

    .stats-grid {
        grid-template-columns: 1fr;
    }

    .table-heading {
        align-items: flex-start;
        gap: 12px;
        flex-direction: column;
    }

    .table-footer {
        align-items: flex-start;
        gap: 7px;
        flex-direction: column;
    }

}

</style>
