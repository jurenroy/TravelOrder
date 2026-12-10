<template>

  <!-- ===================================================== -->
  <!-- DELETE MODAL -->
  <!-- ===================================================== -->

  <div v-if="showDeleteModal" class="modal-overlay">

    <div class="delete-modal">

      <h3>Delete Memo</h3>

      <p>
        Are you sure you want to delete this memo?
      </p>

      <p>
        <strong>{{ selectedMemo?.subject }}</strong>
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

    <!-- ===================================================== -->
    <!-- SEARCH / FILTER SECTION -->
    <!-- ===================================================== -->

    <div class="filter-section">

      <div
        v-if="mawala"
        class="luxury-search-box"
        :style="mobileMarginStyle"
      >

        <img
          class="luxury-search-icon"
          @click="applyFilters"
          src="../../assets/search.png"
          alt="Search"
          style="cursor: pointer;"
        />

        <input
          class="luxury-search-input"
          type="text"
          v-model="searchQuery"
          @keyup.enter="applyFilters"
          placeholder="Search Memo"
        />

      </div>


      <input
        v-model="memoDate"
        @input="applyFilters"
        type="date"
        placeholder="Memo Date"
        class="filter-input"
      >


      <button
        @click="clearFilters"
        class="clear-btn"
      >
        Clear Filters
      </button>


      <button
        v-if="isAdmin"
        @click="$refs.memoModal.openCreateModal()"
        class="create-btn"
      >
        Create New Memo
      </button>

    </div>


    <!-- ===================================================== -->
    <!-- MEMO MODAL -->
    <!-- ===================================================== -->

    <memo-modal
      ref="memoModal"
      @saved="fetchData"
    ></memo-modal>


    <!-- ===================================================== -->
    <!-- MEMO TABLE -->
    <!-- ===================================================== -->

    <div v-if="mawala" class="outer">

      <div class="scrollable-table">

        <table>

          <thead style="z-index: 1;">

            <tr>

              <!-- DATE -->

              <th
                style="text-align: center;"
                @click="sortData('date')"
              >

                Memo Date

                <span
                  :style="{
                    color:
                      sortOrder === 'asc'
                        ? 'green'
                        : sortOrder === 'desc'
                        ? 'red'
                        : 'black',
                    fontWeight: 'bold'
                  }"
                  v-if="sortKey == 'date'"
                >

                  {{
                    sortOrder === 'asc'
                      ? '↑'
                      : sortOrder === 'desc'
                      ? '↓'
                      : ''
                  }}

                </span>

              </th>


              <!-- TO / FOR -->

              <th style="text-align: center;">
                To / For
              </th>


              <!-- THRU -->

              <th style="text-align: center;">
                Thru
              </th>


              <!-- FROM -->

              <th style="text-align: center;">
                From
              </th>


              <!-- SUBJECT -->

              <th
                style="text-align: center;"
                @click="sortData('subject')"
              >

                Subject

                <span
                  :style="{
                    color:
                      sortOrder === 'asc'
                        ? 'green'
                        : sortOrder === 'desc'
                        ? 'red'
                        : 'black',
                    fontWeight: 'bold'
                  }"
                  v-if="sortKey == 'subject'"
                >

                  {{
                    sortOrder === 'asc'
                      ? '↑'
                      : sortOrder === 'desc'
                      ? '↓'
                      : ''
                  }}

                </span>

              </th>


              <!-- ACTIONS -->

              <th style="text-align: center;">
                Actions
              </th>

            </tr>

          </thead>


          <tbody>

            <tr
              v-for="item in sortedFormData"
              :key="item.id"
            >

              <!-- DATE -->

              <td>
                {{ formatDate(item.date) }}
              </td>


              <!-- TO / FOR -->

              <td>

                <strong>
                  {{ item.memo_addressee_type }}:
                </strong>

                {{ item.memo_addressee }}

              </td>


              <!-- THRU -->

              <td>

                <span v-if="item.memo_thru">
                  {{ item.memo_thru }}
                </span>

                <span v-else>
                  —
                </span>

              </td>


              <!-- FROM -->

              <td>
                {{ item.memo_from }}
              </td>


              <!-- SUBJECT -->

              <td>
                {{ item.subject }}
              </td>


              <!-- ACTIONS -->

              <td>

                <div v-if="isAdmin">

                  <button
                    class="edit-btn"
                    @click="$refs.memoModal.openEditModal(item)"
                  >
                    Edit
                  </button>

                  <button
                    class="delete-btn"
                    @click="openDeleteModal(item)"
                  >
                    Delete
                  </button>

                </div>


                <button
                  v-if="item.memo_scan_copy && item.memo_scan_copy.length"
                  class="view-btn"
                  @click="openImageModal(item.memo_scan_copy)"
                >
                  View File
                </button>

              </td>

            </tr>

          </tbody>

        </table>


        <h1
          style="text-align: center;"
          v-if="sortedFormData.length === 0"
        >
          No Memo Found
        </h1>

      </div>

    </div>

  </div>


  <!-- ===================================================== -->
  <!-- IMAGE / PDF MODAL -->
  <!-- ===================================================== -->

  <div
    v-if="isImageModalOpen"
    class="image-modal"
    @click="closeImageModal"
  >

    <div
      class="image-modal-content"
      @click.stop
    >

      <img
        :src="imgurl"
        alt="Download to View Scan Copy"
        class="modal-image"
      />


      <div class="image-modal-buttons">

        <button
          class="nav-btn"
          @click="prevImage"
          :disabled="currentImageIndex === 0"
        >
          Prev
        </button>


        <button
          class="nav-btn"
          @click="nextImage"
          :disabled="currentImageIndex === memoImages.length - 1"
        >
          Next
        </button>


        <button
          @click="downloadImage(currentImageUrl)"
          class="download-btn"
        >
          Download
        </button>


        <button
          @click="closeImageModal"
          class="close-botn"
        >
          Close
        </button>

      </div>

    </div>

  </div>

</template>


<script>

import axios from 'axios';
import { API_BASE_URL } from '../../config';
import MemoModal from './Modal.vue';
import { useAuthStore } from '../../store/auth.js';


export default {

  components: {
    MemoModal
  },


  data() {

    return {

      formData: [],

      searchQuery: '',

      memoDate: '',

      sortKey: 'date',

      sortOrder: 'desc',

      load: true,

      mawala: false,

      isImageModalOpen: false,

      currentImageUrl: '',

      imgurl: '',

      memoImages: [],

      currentImageIndex: 0,

      userId: null,

      isAdmin: false,

      showDeleteModal: false,

      selectedMemo: null,

    };

  },


  mounted() {

    const authStore = useAuthStore();

    this.userId = authStore.name_id;

    this.isAdmin = [76, 24].includes(this.userId);

    this.fetchData();

  },


  methods: {


    // =====================================================
    // DELETE MODAL
    // =====================================================

    openDeleteModal(item) {

      this.selectedMemo = item;

      this.showDeleteModal = true;

    },


    closeDeleteModal() {

      this.showDeleteModal = false;

      this.selectedMemo = null;

    },


    async confirmDelete() {

      try {

        await axios.delete(
          `${API_BASE_URL}/memo/${this.selectedMemo.id}`
        );


        this.closeDeleteModal();

        await this.fetchData();

      } catch (error) {

        console.error(error);

        alert('Failed to delete Memo.');

      }

    },


    // =====================================================
    // FETCH DATA
    // =====================================================

    async fetchData() {

      try {

        const params = {};

        if (this.searchQuery) {
          params.search = this.searchQuery;
        }

        if (this.memoDate) {
          params.date = this.memoDate;
        }


        const response = await axios.get(
          `${API_BASE_URL}/memo`,
          { params }
        );


        this.mawala = true;

        this.load = false;

        this.formData = response.data;

      } catch (error) {

        console.error(
          'Error fetching memo data:',
          error
        );

      }

    },


    // =====================================================
    // FILTER
    // =====================================================

    applyFilters() {

      this.fetchData();

    },


    clearFilters() {

      this.searchQuery = '';

      this.memoDate = '';

      this.fetchData();

    },


    // =====================================================
    // SORT
    // =====================================================

    sortData(key) {

      if (this.sortKey === key) {

        this.sortOrder =
          this.sortOrder === 'asc'
            ? 'desc'
            : 'asc';

      } else {

        this.sortKey = key;

        this.sortOrder = 'asc';

      }

    },


    // =====================================================
    // FORMAT DATE
    // =====================================================

    formatDate(date) {

      if (!date) {
        return '';
      }

      return date.substring(0, 10);

    },


    // =====================================================
    // OPEN FILE MODAL
    // =====================================================

    openImageModal(files) {

      this.memoImages = [];

      if (Array.isArray(files)) {

        this.memoImages.push(...files);

      } else if (files) {

        this.memoImages.push(files);

      }


      if (this.memoImages.length === 0) {
        return;
      }


      this.currentImageIndex = 0;

      this.currentImageUrl =
        this.memoImages[0];

      this.imgurl =
        `${API_BASE_URL}/storage/Memo/${encodeURIComponent(
          this.currentImageUrl
        )}`;

      this.isImageModalOpen = true;

    },


    // =====================================================
    // NEXT FILE
    // =====================================================

    nextImage() {

      if (
        this.currentImageIndex <
        this.memoImages.length - 1
      ) {

        this.currentImageIndex++;

        this.updateModalImage();

      }

    },


    // =====================================================
    // PREVIOUS FILE
    // =====================================================

    prevImage() {

      if (
        this.currentImageIndex > 0
      ) {

        this.currentImageIndex--;

        this.updateModalImage();

      }

    },


    // =====================================================
    // UPDATE FILE
    // =====================================================

    updateModalImage() {

      this.currentImageUrl =
        this.memoImages[
          this.currentImageIndex
        ];

      this.imgurl =
        `${API_BASE_URL}/storage/Memo/${encodeURIComponent(
          this.currentImageUrl
        )}`;

    },


    // =====================================================
    // CLOSE FILE MODAL
    // =====================================================

    closeImageModal() {

      this.isImageModalOpen = false;

      this.currentImageUrl = '';

      this.imgurl = '';

      this.memoImages = [];

      this.currentImageIndex = 0;

    },


    // =====================================================
    // DOWNLOAD FILE
    // =====================================================

    async downloadImage(filename) {

      try {

        const response = await fetch(
          `${API_BASE_URL}/storage/Memo/${encodeURIComponent(
            filename
          )}`
        );


        const blob =
          await response.blob();


        const link =
          document.createElement('a');

        link.href =
          URL.createObjectURL(blob);

        link.download =
          filename;

        document.body.appendChild(link);

        link.click();

        document.body.removeChild(link);

        URL.revokeObjectURL(
          link.href
        );

      } catch (error) {

        console.error(
          'Error downloading memo:',
          error
        );

      }

    },

  },


  computed: {


    // =====================================================
    // SORTED DATA
    // =====================================================

    sortedFormData() {

      let data =
        this.formData.slice();


      data.sort((a, b) => {

        let aValue =
          a[this.sortKey];

        let bValue =
          b[this.sortKey];


        if (aValue == null) {
          return 1;
        }

        if (bValue == null) {
          return -1;
        }


        if (
          typeof aValue === 'string' &&
          typeof bValue === 'string'
        ) {

          aValue =
            aValue.toLowerCase();

          bValue =
            bValue.toLowerCase();

        }


        if (aValue === bValue) {
          return 0;
        }


        return this.sortOrder === 'asc'
          ? (aValue > bValue ? 1 : -1)
          : (aValue < bValue ? 1 : -1);

      });


      return data;

    },


    // =====================================================
    // MOBILE STYLE
    // =====================================================

    mobileMarginStyle() {

      const isMobile =
        window.innerWidth <= 768;


      return isMobile

        ? {
            marginRight: '-50px',
            marginLeft: '-50px',
            marginTop: '20px',
            scale: '0.7'
          }

        : {
            marginRight: '-50px',
            marginLeft: '-50px',
            marginTop: '0px',
            scale: '0.7'
          };

    }

  }

};

</script>


<style>

/* ===================================================== */
/* IMAGE MODAL */
/* ===================================================== */

.image-modal {

  position: fixed;

  top: 0;
  left: 0;

  width: 100%;
  height: 100%;

  background-color:
    rgba(0, 0, 0, 0.8);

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

  box-shadow:
    0 4px 8px
    rgba(0, 0, 0, 0.2);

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

  flex-wrap: wrap;

  justify-content: center;

  gap: 12px;

  margin-top: 15px;

}


/* ===================================================== */
/* NAVIGATION */
/* ===================================================== */

.nav-btn {

  padding: 10px 18px;

  border: none;

  border-radius: 6px;

  font-size: 15px;

  cursor: pointer;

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


/* ===================================================== */
/* DOWNLOAD / CLOSE */
/* ===================================================== */

.download-btn {

  background-color: #007bff;

  color: #fff;

  border: none;

  padding: 10px 18px;

  border-radius: 6px;

  cursor: pointer;

}


.download-btn:hover {

  background-color: #0056b3;

}


.close-botn {

  background-color: #6c757d;

  color: #fff;

  border: none;

  padding: 10px 18px;

  border-radius: 6px;

  cursor: pointer;

}


/* ===================================================== */
/* TABLE BUTTONS */
/* ===================================================== */

.edit-btn,
.view-btn,
.delete-btn {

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


.edit-btn:hover,
.view-btn:hover,
.delete-btn:hover {

  background-color: #333;

}


/* ===================================================== */
/* FILTER */
/* ===================================================== */

.filter-section {

  display: flex;

  gap: 10px;

  margin-bottom: 20px;

  flex-wrap: wrap;

  align-items: center;

}


.search-input,
.filter-input {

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


/* ===================================================== */
/* DELETE MODAL */
/* ===================================================== */

.modal-overlay {

  position: fixed;

  top: 0;
  left: 0;

  width: 100%;
  height: 100%;

  background:
    rgba(0, 0, 0, 0.5);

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

  box-shadow:
    0 4px 15px
    rgba(0, 0, 0, 0.2);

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


/* ===================================================== */
/* MOBILE */
/* ===================================================== */

@media (max-width: 768px) {

  .filter-section {

    flex-direction: column;

    align-items: stretch;

  }


  .search-input,
  .filter-input,
  .clear-btn,
  .create-btn {

    width: 100%;

    margin-bottom: 10px;

  }


  .outer {

    overflow-x: auto;

  }


  .scrollable-table table {

    min-width: 900px;

  }

}


@media (max-width: 480px) {

  .nav-btn,
  .action-btn {

    flex: 1 1 45%;

    font-size: 16px;

    padding: 12px 0;

  }

}

</style>