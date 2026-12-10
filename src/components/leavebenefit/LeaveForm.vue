<template>
  <div class="formet">
    <h3>Add Leave</h3>

    <!-- Searchable dropdown for users -->
    <div class="input-group dropdown">
    <input
      type="text"
      v-model="userSearch"
      placeholder="Select User"
      @focus="onFocus"
      @input="onInput"
      @blur="hideDropdown"
    />
    <label>User</label>

    <ul v-if="showUsers" class="dropdown-list">
      <li
        v-for="user in filteredUsers"
        :key="user.name_id"
        @mousedown.prevent="selectUser(user)"
      >
        {{ fullName(user) }}
      </li>
      <li v-if="filteredUsers.length === 0" class="no-match">
        No match found
      </li>
    </ul>
  </div>

    <!-- Leave Category dropdown -->
    <div class="input-group">
      <select v-model="form.leave_category_id" required>
        <option disabled value="">Select Leave Category</option>
        <option v-for="(category, index) in leaveCategories" :key="index" :value="category">
          {{ category }}
        </option>
      </select>
      <label>Leave Category</label>
    </div>

    <!-- Type dropdown (Credit / Debit) -->
    <div class="input-group">
      <select v-model="form.type" required>
        <option disabled value="">Select Type</option>
        <option value="credit">Credit</option>
        <option value="debit">Debit</option>
      </select>
      <label>Type</label>
    </div>

    <div class="input-group">
      <input
        v-model="form.value"
        placeholder="Value (e.g. 8 or -4)"
        required
      />
      <label>Value</label>
    </div>

    <div class="input-group">
      <input
        v-model="form.description"
        placeholder="Reason for Leave Adjustment"
        required
      />
      <label>Description</label>
    </div>

    <button @click="submit">Submit</button>
  </div>
</template>

<script>
import axios from "axios";
import { API_BASE_URL } from "@/config";

const api = axios.create({
  baseURL: `${API_BASE_URL}/`,
});

export default {
  data() {
    return {
      form: {
        user_id: null,
        leave_category_id: "",
        value: "",
        type: "",
        description: "",
      },
      userSearch: "",
      showUsers: false,
      users: [], // fetched from API
      leaveCategories: [
        "Wellness Leave",
        "Sick Leave",
        "Vacation Leave",
        "Special Privilege Leave",
      ],
    };
  },
  computed: {
  filteredUsers() {
      const search = this.userSearch.trim().toLowerCase();
      if (!search) return [];
      return this.users.filter((user) => {
        const fullText = [
          user.first_name,
          user.middle_init,
          user.last_name,
        ]
          .join(" ")
          .toLowerCase();
        return fullText.includes(search);
      });
    },
  },
  methods: {
    fullName(user) {
      return `${user.first_name} ${user.middle_init?.replace(".", "") || ""} ${user.last_name}`
        .replace(/\s+/g, " ")
        .toUpperCase()
        .trim();
    },
    async fetchUsers() {
      try {
        const res = await api.get("/get_names_json");
        this.users = res.data;
      } catch (e) {
        console.error("Failed to fetch users:", e);
      }
    },
    onFocus() {
      // If user already selected, clear search on click
      if (this.form.user_id) {
        this.form.user_id = null;
        this.userSearch = "";
      }
      // Don't show dropdown until user types
      this.showUsers = !!this.userSearch;
    },
    onInput() {
      // Show dropdown only if user typed something
      this.showUsers = !!this.userSearch;
    },
    hideDropdown() {
      // small delay so click selection works
      setTimeout(() => {
        this.showUsers = false;
      }, 100);
    },
    selectUser(user) {
      this.form.user_id = user.name_id;
      this.userSearch = this.fullName(user);
      this.showUsers = false;
    },
    async submit() {
      try {
        await api.post("/leave-benefits", this.form);

        // reset form
        this.form.user_id = null;
        this.userSearch = "";
        this.form.leave_category_id = "";
        this.form.type = "";
        this.form.value = "";
        this.form.description = "";

        this.$emit("refresh");
      } catch (error) {
        console.error(error);
      }
    },
  },
   mounted() {
    this.fetchUsers();
  },
};
</script>

<style scoped>
.formet {
  min-width: 350px;
  background: linear-gradient(150deg, #f0c36d, #b8860b);
  width: 350px;
  padding: 20px;
  border-radius: 10px;
}

h3 {
  color: #333;
}

.input-group {
  position: relative;
  margin-bottom: 18px;
}

.input-group input {
  width: 100%;
  padding: 14px 12px;
  border: 1px solid #dcdcdc;
  border-radius: 10px;
  font-size: 14px;
  outline: none;
  background: #fff;
  box-sizing: border-box;
  transition: all 0.2s ease;
}

.input-group input:focus {
  border-color: #4f46e5;
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
}

/* Hide placeholder when focused */
.input-group input:focus::placeholder {
  color: transparent;
}

.input-group label {
  position: absolute;
  left: 12px;
  top: 14px;
  background: white;
  padding: 0 4px;
  color: #666;
  font-size: 14px;
  opacity: 0;
  pointer-events: none;
  transition: all 0.2s ease;
}

/* Float label when focused or has content */
.input-group input:focus + label,
.input-group input:not(:placeholder-shown) + label {
  top: -9px;
  left: 10px;
  font-size: 12px;
  color: #ffffff;
  opacity: 1;
  background-color: black;
}
/* Dropdown list for users */
.dropdown-list {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  border: 1px solid #dcdcdc;
  border-top: none;
  border-radius: 0 0 10px 10px;
  background: white;
  max-height: 150px;
  overflow-y: auto;
  z-index: 100;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  list-style: none; /* remove bullets */
}
.dropdown-list li {
  padding: 10px;
  cursor: pointer;
  list-style: none; /* remove bullets */
}
.dropdown-list li:hover { background: #f0f0f0; }

button {
  width: 100%;
  padding: 12px;
  border: none;
  border-radius: 10px;
  background: #292410;
  color: white;
  font-size: 14px;
  cursor: pointer;
  transition: 0.2s ease;
}

button:hover {
  background: #685e03;
}
</style>