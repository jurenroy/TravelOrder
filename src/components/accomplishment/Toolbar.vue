<template>
  <div class="toolbar notprintable">
    <div style="display: flex; flex-direction: column">
      <div>
        <select v-model="month" @change="applyFilters">
          <option v-for="item in months" :key="item.value" :value="item.value">
            {{ item.label }}
          </option>
        </select>

        <select v-model="cutoff" @change="applyFilters">
          <option value="all">All</option>

          <option value="first">First Cutoff (1-15)</option>

          <option value="second">Second Cutoff (16-End)</option>
        </select>
      </div>

      <div class="search-box">
        <input
          v-model="search"
          placeholder="Search employee..."
          @keyup.enter="searchEmployee"
        />

        <button
          class="search-btn"
          type="button"
          @click="searchEmployee"
          aria-label="Search"
        >
          🔍
        </button>
      </div>
    </div>
    <!-- <button @click="applyFilters">Apply Filters</button> -->
  </div>
</template>

<script>
import { API_BASE_URL } from "@/config";
import axios from "axios";

export default {
  name: "Toolbar",

  data() {
    return {
      month: this.getCurrentMonth(),

      cutoff: "all",

      search: "",

      names: [],

      selectedEmployee: null,

      months: [],
    };
  },

  mounted() {
    this.generateMonths();

    this.loadNames();
  },

  methods: {
    getCurrentMonth() {
      let date = new Date();

      return (
        date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0")
      );
    },

    generateMonths() {
      let today = new Date();

      for (let i = 0; i < 12; i++) {
        let date = new Date(
          today.getFullYear(),

          today.getMonth() - i,

          1
        );

        let value =
          date.getFullYear() +
          "-" +
          String(date.getMonth() + 1).padStart(2, "0");

        this.months.push({
          value: value,

          label: date.toLocaleString("default", {
            month: "long",
            year: "numeric",
          }),
        });
      }
    },

    async loadNames() {
      try {
        const response = await axios.get(
          `${API_BASE_URL}/get_names_json/`
        );

        this.names = response.data;
      } catch (error) {
        console.log("Names loading error", error);
      }
    },

    searchEmployee() {
      if (!this.search) {
        this.selectedEmployee = null;

        this.applyFilters();

        return;
      }

      let keyword = this.search.toLowerCase().trim();

      let found = this.names.filter((name) => {
        return (
          (name.first_name || "").toLowerCase().includes(keyword) ||
          (name.last_name || "").toLowerCase().includes(keyword) ||
          (name.middle_init || "").toLowerCase().includes(keyword)
        );
      });

      if (found) {
        this.selectedEmployee = found.map((employee) => employee.first_name);

        this.applyFilters();
      }
      console.log(this.selectedEmployee);
    },

    applyFilters() {
      console.log(this.month);
      this.$emit(
        "filter",

        {
          month: this.month,

          cutoff: this.cutoff,

          employee_ids: this.selectedEmployee,
        }
      );
    },
  },
};
</script>
<style>
.toolbar {
  width: 100%;
  padding: 12px;

  background: transparent;

  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.toolbar select {
  height: 38px;

  padding: 0 12px;

  border: 1px solid #ddd;

  border-radius: 8px;

  background: white;

  font-size: 14px;

  cursor: pointer;

  outline: none;
}

.toolbar select:focus {
  border-color: #2563eb;

  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
}

/* SEARCH */

.search-box {
  position: relative;

  width: 300px;

  max-width: 100%;
}

.search-box input {
  width: 100%;

  height: 42px;

  padding: 0 45px 0 15px;

  border-radius: 22px;

  border: 1px solid #ddd;

  background: #f8f9fa;

  font-size: 14px;

  outline: none;

  transition: 0.2s;

  box-sizing: border-box;
}

.search-box input:focus {
  background: white;

  border-color: #2563eb;

  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
}

.search-btn {
  position: absolute;

  right: 5px;

  top: 50%;

  transform: translateY(-50%);

  width: 34px;

  height: 34px;

  border-radius: 50%;

  border: none;

  background: #2563eb;

  color: white;

  cursor: pointer;

  display: flex;

  align-items: center;

  justify-content: center;

  font-size: 16px;
}

.search-btn:hover {
  background: #1d4ed8;
}

@media (max-width: 768px) {
  .toolbar {
    flex-direction: column;
  }

  .toolbar select {
    width: 100%;
  }

  .search-box {
    width: 100%;
  }
}
@media print {
  .notprintable {
    display: none !important;
  }
}
</style>
