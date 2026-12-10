<template>
  <div v-if="showDeleteModal" class="modal-overlay">

    <div class="delete-modal">

        <h3>Delete RSO</h3>

        <p>
            Are you sure you want to delete
            <strong>{{ selectedRso.rso_number }}</strong>?
        </p>

        <div class="modal-actions">

            <button class="cancel-b0tn" @click="closeDeleteModal">
                No
            </button>

            <button class="confirm-btn" @click="confirmDelete">
                Yes, Delete
            </button>

        </div>

    </div>

</div>


  <div>
    <!-- Search and Filter Section -->
    <div class="filter-section">
      <div v-if="mawala" class="luxury-search-box" :style="mobileMarginStyle">
        <img class="luxury-search-icon" @click="applyFilters" src="../../assets/search.png" alt="Search" style="cursor: pointer;"/>
        <input class="luxury-search-input" type="text" v-model="searchQuery" @keyup.enter="applyFilters "placeholder="Search Name" />
      </div>
      <input v-model="scheduledDate" @input="applyFilters" type="date" placeholder="Scheduled Date" class="filter-input">
      <button @click="clearFilters" class="clear-btn">Clear Filters</button>
      <button v-if="isAdmin" @click="$refs.rsoModal.openCreateModal()" class="create-btn">Create New RSO</button>
    </div>

    <!-- Modal for Create/Edit -->
    <rso-modal ref="rsoModal" @saved="fetchData"></rso-modal>

    <!-- Table displaying RSOs -->
    <div v-if="mawala" class="outer">
      <div class="scrollable-table">
        <table>
          <thead style="z-index: 1;">
            <tr>
              <th style="text-align: center; " @click="sortData('rso_number')">SO Number
                <span :style="{ color: sortOrder === 'asc' ? 'green' : sortOrder === 'desc' ? 'red' : 'black', fontWeight: 'bold' }" v-if="sortKey == 'rso_number'">
                  {{ sortOrder === 'asc' ? '↑' : sortOrder === 'desc' ? '↓' : '' }}
                </span>
              </th>
              <th style="text-align: center;" @click="sortData('rso_date')">SO Date
                <span :style="{ color: sortOrder === 'asc' ? 'green' : sortOrder === 'desc' ? 'red' : 'black', fontWeight: 'bold' }" v-if="sortKey == 'rso_date'">
                  {{ sortOrder === 'asc' ? '↑' : sortOrder === 'desc' ? '↓' : '' }}
                </span>
              </th>
              <th style="text-align: center;">SO Subject</th>
              <th style="text-align: center;" @click="sortData('scheduled_dates')">Scheduled Dates
                <span :style="{ color: sortOrder === 'asc' ? 'green' : sortOrder === 'desc' ? 'red' : 'black', fontWeight: 'bold' }" v-if="sortKey == 'scheduled_dates'">
                  {{ sortOrder === 'asc' ? '↑' : sortOrder === 'desc' ? '↓' : '' }}
                </span>
              </th>
              <th style="text-align: center;">Assigned Personnel</th>
              <th style="text-align: center;">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in sortedFormData" :key="item.id">
              <td>{{ item.rso_number }}</td>
              <td>{{ item.rso_date }}</td>
              <td>{{ item.rso_subject }}</td>
              <td>{{ item.rso_scheduled_dates_from }} {{item.rso_scheduled_dates_from && item.rso_scheduled_dates_to ? 'to' : ''}} {{ item.rso_scheduled_dates_to }} {{ formatInclusiveDates(item.inclusivedates) }}</td>
              <td>{{ getName(item.rso_name) }}</td>
              <td>
                <!-- Edit button to open modal -->
                 <div v-if="isAdmin">
                <button class="edit-btn" @click="$refs.rsoModal.openEditModal(item)">Edit</button>
                <button class="delete-btn" @click="openDeleteModal(item)">Delete</button>
                </div>
                  <button class="view-btn" @click="openImageModal(item.rso_scan_copy)">View File</button>
                
              </td>
            </tr>
          </tbody>
        </table>
        <h1 style="text-align: center;" v-if="sortedFormData.length === 0">No RSO Found</h1>
      </div>
    </div>
  </div>

  <!-- Image Modal -->
  <!-- <div v-if="isImageModalOpen" class="image-modal" @click="closeImageModal">
    <div class="image-modal-content" @click.stop>
      <img :src="imgurl" alt="Scan Copy" class="modal-image" />
      <div class="image-modal-buttons">
        <button @click="downloadImage(currentImageUrl)" class="download-btn">Download</button>
        <button @click="closeImageModal" class="close-botn">Close</button>
      </div>
    </div>
  </div> -->
  <div v-if="isImageModalOpen" class="image-modal" @click="closeImageModal">
  <div class="image-modal-content" @click.stop>
    <img :src="imgurl" alt="Download to View Scan Copy" class="modal-image" />
    <div class="image-modal-buttons">
      <button @click="prevImage" :disabled="currentImageIndex === 0">Prev</button>
      <button @click="nextImage" :disabled="currentImageIndex === rsoImages.length - 1">Next</button>
      <button @click="downloadImage(currentImageUrl)" class="download-btn">Download</button>
      <button @click="closeImageModal" class="close-botn">Close</button>
    </div>
  </div>
</div>
</template>

<script>
import axios from 'axios';
import { API_BASE_URL } from '../../config';
import RsoModal from './RsoModal.vue'; // Import the modal component
import { useAuthStore } from '../../store/auth.js';

export default {
  components: {
    RsoModal, // Register the modal component
  },
  data() {
    return {
      formData: [],
      searchQuery: '',
      scheduledDate: '',
      sortKey: 'rso_number',
      sortOrder: 'desc',
      selectedStatus: 'Me',
      options: ['All', 'Me'],
      load: true,
      mawala: false,
      editFormData: {},
      isImageModalOpen: false,
      currentImageUrl: '',
      imgurl: '',
      // NEW: for multiple files
    rsoImages: [],         // array of all image filenames
    currentImageIndex: 0,  // track which image is showing
      names: {},
      userId: null,
      isAdmin: false,

      showDeleteModal: false,
      selectedRso: null,
    };
  },
  mounted() {
    const authStore = useAuthStore();
    this.userId = authStore.name_id;
    this.isAdmin = [76, 24].includes(this.userId);
    this.fetchData();
    this.fetchNames();
  },
  methods: {
    formatInclusiveDates(dates) {
  if (!dates) return '';

  try {
    const parsed = typeof dates === 'string'
      ? JSON.parse(dates)
      : dates;

    if (!Array.isArray(parsed) || !parsed.length) return '';

    const sortedDates = [...new Set(parsed)].sort();

    const groups = [];
    let start = sortedDates[0];
    let previous = sortedDates[0];

    const nextDay = (date) => {
      const d = new Date(date + 'T00:00:00');
      d.setDate(d.getDate() + 1);
      return d.toISOString().split('T')[0];
    };

    for (let i = 1; i < sortedDates.length; i++) {
      const current = sortedDates[i];

      if (current === nextDay(previous)) {
        previous = current;
      } else {
        groups.push({ start, end: previous });
        start = current;
        previous = current;
      }
    }

    groups.push({ start, end: previous });

    const formatDate = (date) => {
      return new Date(date + 'T00:00:00')
        .toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        });
    };

    return groups.map(group => {
      if (group.start === group.end) {
        return formatDate(group.start);
      }

      const startDate = new Date(group.start + 'T00:00:00');
      const endDate = new Date(group.end + 'T00:00:00');

      if (startDate.getFullYear() === endDate.getFullYear() &&
          startDate.getMonth() === endDate.getMonth()) {
        return `${startDate.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric'
        })}-${endDate.getDate()}, ${endDate.getFullYear()}`;
      }

      return `${formatDate(group.start)} - ${formatDate(group.end)}`;

    }).join(', ');

  } catch (error) {
    console.error('Invalid inclusive dates:', error);
    return '';
  }
},
      openDeleteModal(item) {

        this.selectedRso = item;

        this.showDeleteModal = true;
    },

    closeDeleteModal() {

        this.showDeleteModal = false;

        this.selectedRso = null;
    },

    async confirmDelete() {

        try {

            await axios.delete(
                `${API_BASE_URL}/rso/${encodeURIComponent(this.selectedRso.rso_number)}`
            );

            // close modal
            this.closeDeleteModal();

            // reload list
            this.fetchRso();

        } catch (error) {

            console.error(error);

            alert('Failed to delete RSO.');

        }
    },

    async fetchData() {
      try {
        const params = {};
        if (this.searchQuery) params.search = this.searchQuery;
        if (this.scheduledDate) params.scheduled_date = this.scheduledDate;
        if (this.userId) params.name = this.userId;

        const response = await axios.get(`${API_BASE_URL}/rso`, { params });
        this.mawala = true;
        this.load = false;
        this.formData = response.data;
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    },
    applyFilters() {
      this.fetchData();
    },
    clearFilters() {
      this.searchQuery = '';
      this.scheduledDate = '';
      this.fetchData();
    },
    fetchNames() {
      axios.get(`${API_BASE_URL}/get_names_json`)
        .then(response => {
          this.names = response.data;
        })
        .catch(error => {
          console.error('Error fetching names:', error);
        });
    },
    getName(nameIds) {
      if (!nameIds) return 'Unknown';

      if (nameIds === 'all') return 'All Personnels';

      const ids = String(nameIds)
        .split(',')
        .map(id => parseInt(id.trim(), 10))
        .filter(Boolean);

      const namesArray = ids.map(id => {
        const name = this.names[id - 1]; // ✅ correct for IDs starting at 1
        if (!name) return null;
      
        const { first_name, middle_init, last_name } = name;
        return `${first_name.toUpperCase()} ${middle_init.toUpperCase()} ${last_name.toUpperCase()}`;
      }).filter(Boolean);
    
      if (namesArray.length === 0) return 'Unknown';
      if (namesArray.length === 1) return namesArray[0];
      if (namesArray.length === 2) return namesArray.join(' and ');
    
      const lastName = namesArray.pop();
      return `${namesArray.join(', ')}, and ${lastName}`;
    },
    sortData(key) {
      this.sortKey = key;
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc'; // Toggle order
    },
    // openImageModal(scanCopyUrl) {
    //   this.currentImageUrl = scanCopyUrl;
    //   this.imgurl=`${API_BASE_URL}/storage/RSO/${scanCopyUrl}`
    //   this.isImageModalOpen = true;
    // },
    openImageModal(rso) {
  // Combine main file + attachments
  this.rsoImages = [];
  if (rso) {
    this.rsoImages.push(...rso); // rso_scan_copy is an array of files
  }

  this.currentImageIndex = 0;
  this.currentImageUrl = this.rsoImages[0];
  this.imgurl = `${API_BASE_URL}/storage/RSO/${this.currentImageUrl}`;
  this.isImageModalOpen = true;
},
nextImage() {
  if (this.currentImageIndex < this.rsoImages.length - 1) {
    this.currentImageIndex++;
    this.updateModalImage();
  }
},
prevImage() {
  if (this.currentImageIndex > 0) {
    this.currentImageIndex--;
    this.updateModalImage();
  }
},
updateModalImage() {
  this.currentImageUrl = this.rsoImages[this.currentImageIndex];
  this.imgurl = `${API_BASE_URL}/storage/RSO/${this.currentImageUrl}`;
},
    closeImageModal() {
      this.isImageModalOpen = false;
      this.currentImageUrl = '';
      this.imgurl = ''
    },
    async downloadImage(scanCopyUrl) {
      try {
        const response = await fetch(`${API_BASE_URL}/storage/RSO/${scanCopyUrl}`);
        const blob = await response.blob();
      
        // Create a temporary URL and trigger download
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = scanCopyUrl;
        document.body.appendChild(link);
        link.click();
      
        // Clean up
        document.body.removeChild(link);
        URL.revokeObjectURL(link.href);
      } catch (error) {
        console.error('Error downloading image:', error);
      }
    },
  },
  computed: {
    sortedFormData() {
      let data = this.formData.slice(); // Clone array to avoid direct mutation
      // Sort data based on selected key and order
      data.sort((a, b) => {
        let aValue = a[this.sortKey];
        let bValue = b[this.sortKey];
        return this.sortOrder === 'asc' ? (aValue > bValue ? 1 : -1) : (aValue < bValue ? 1 : -1);
      });
      return data;
    },
    // Dynamically add the margin only on mobile
    mobileMarginStyle() {
      const isMobile = window.innerWidth <= 768; // Adjust to your mobile breakpoint
      return isMobile
        ? { marginRight: '-50px', marginLeft: '-50px', marginTop: '20px', scale: '0.7' }
        : { marginRight: '-50px', marginLeft: '-50px', marginTop: '0px', scale: '0.7'}; // Empty object means no additional margin
    }
  },
};
</script>

<style>
/* Add your previous CSS here or keep it consistent */
.modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0,0,0,0.5);
  display: flex;
  justify-content: center;
  align-items: center;
}
.modal-content {
  background-color: white;
  padding: 20px;
  width: 500px;
  border-radius: 8px;
}

/* Image Modal Styles */
.image-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.8);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.image-modal-content {
  position: relative;
  max-width: 90%;
  max-height: 90%;
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.modal-image {
  width: 100%;
  height: auto;
  max-width: 100%;
  max-height: 80vh;
  object-fit: contain;
  border-radius: 8px;
}

.image-modal-buttons {
  display: flex;
  flex-wrap: wrap; /* allow buttons to wrap on mobile */
  justify-content: center;
  gap: 12px;
  margin-top: 15px;
}

.nav-btn, .action-btn {
  padding: 10px 18px;
  border: none;
  border-radius: 6px;
  font-size: 15px;
  cursor: pointer;
  transition: all 0.2s ease;
}

/* Navigation buttons */
.nav-btn {
  background-color: #f0f0f0;
  color: #333;
}
.nav-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.nav-btn:hover:not(:disabled) {
  background-color: #e0e0e0;
}

/* Action buttons */
.download-btn {
  background-color: #007bff;
  color: #fff;
}
.download-btn:hover {
  background-color: #0056b3;
}

.close-btn {
  background-color: #6c757d;
  color: #fff;
}
.close-btn:hover {
  background-color: #545b62;
}

/* Mobile-friendly: make buttons bigger on small screens */
@media (max-width: 480px) {
  .nav-btn, .action-btn {
    flex: 1 1 45%; /* two buttons per row if needed */
    font-size: 16px;
    padding: 12px 0;
  }
}

.edit-btn, .view-btn, .delete-btn {
  background-color: black;
  color: white;
  border: none;
  padding: 5px 10px;
  cursor: pointer;
  border-radius: 4px;
  min-width: 80px;
  text-align: center;
  height: 40px;
  margin-bottom: 10px;
}

.edit-btn:hover, .view-btn:hover, .delete-btn {
  background-color: #333;
}

.filter-section {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  flex-wrap: wrap;
  align-items: center;
}

.search-input, .filter-input {
  padding: 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 14px;
}

.clear-btn {
  background-color: #dc3545;
  color: white;
  border: none;
  padding: 8px 12px;
  border-radius: 4px;
  cursor: pointer;
}

.clear-btn:hover {
  background-color: #c82333;
}

.create-btn {
  background-color: black;
  color: white;
  border: none;
  padding: 8px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.create-btn:hover {
  background-color: #333;
}
.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0,0,0,0.5);

    display: flex;
    justify-content: center;
    align-items: center;

    z-index: 999;
}

.delete-modal {
    background: white;
    padding: 24px;
    border-radius: 12px;
    width: 350px;
    box-shadow: 0 4px 15px rgba(0,0,0,0.2);
}

.modal-actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 20px;
}

.cancel-b0tn {
    background: #ccc;
    border: none;
    padding: 10px 16px;
    border-radius: 6px;
    cursor: pointer;
    color: black;
}

.confirm-btn {
    background: #e53935;
    color: white;
    border: none;
    padding: 10px 16px;
    border-radius: 6px;
    cursor: pointer;
}
/* Mobile responsiveness */
@media (max-width: 768px) {
  .filter-section {
    flex-direction: column;
    align-items: stretch;
  }

  .search-input, .filter-input, .clear-btn, .create-btn {
    width: 100%;
    margin-bottom: 10px;
  }

  .outer {
    overflow-x: auto;
  }

  .scrollable-table table {
    min-width: 600px;
  }
}
</style>
