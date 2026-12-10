<template>
  <div class="outer">

    <!-- ===================================================== -->
    <!-- MAIN MEMO MODAL -->
    <!-- ===================================================== -->

    <div v-if="isModalOpen" class="modal">

      <div class="modal-content">

        <h2>
          {{ isEditMode ? 'Edit Memo' : 'Create Memo' }}
        </h2>

        <form @submit.prevent="saveMemo">

          <!-- ================================================= -->
          <!-- MEMO DATE -->
          <!-- ================================================= -->

          <div class="form-group">

            <label>Memo Date:</label>

            <input
              type="date"
              v-model="memoData.date"
              required
            />

          </div>


          <!-- ================================================= -->
          <!-- TO / FOR -->
          <!-- ================================================= -->

          <div class="form-row">

            <div class="form-group">

              <label>Type:</label>

              <select
                v-model="memoData.memo_addressee_type"
                required
              >

                <option value="">
                  Select Type
                </option>

                <option value="TO">
                  TO
                </option>

                <option value="FOR">
                  FOR
                </option>

              </select>

            </div>


            <div class="form-group">

              <label>
                {{ memoData.memo_addressee_type || 'TO / FOR' }}:
              </label>

              <input
                type="text"
                v-model="memoData.memo_addressee"
                placeholder="e.g. REGIONAL DIRECTOR"
                required
              />

            </div>

          </div>


          <!-- ================================================= -->
          <!-- THRU -->
          <!-- ================================================= -->

          <div class="form-group">

            <label>THRU:</label>

            <input
              type="text"
              v-model="memoData.memo_thru"
              placeholder="e.g. ASSISTANT REGIONAL DIRECTOR"
            />

          </div>


          <!-- ================================================= -->
          <!-- FROM -->
          <!-- ================================================= -->

          <div class="form-group">

            <label>FROM:</label>

            <input
              type="text"
              v-model="memoData.memo_from"
              placeholder="e.g. DIVISION CHIEF"
              required
            />

          </div>


          <!-- ================================================= -->
          <!-- SUBJECT -->
          <!-- ================================================= -->

          <div class="form-group">

            <label>Memo Subject:</label>

            <textarea
              v-model="memoData.subject"
              required
              rows="4"
              placeholder="Enter memo subject..."
            ></textarea>

          </div>


          <!-- ================================================= -->
          <!-- SCAN COPY / MAIN READER -->
          <!-- ================================================= -->

          <div class="form-group">

            <label>Scan Copy / First Page:</label>

            <input
              ref="mainFileInput"
              type="file"
              @change="handleFileUpload"
              :disabled="isProcessingFile"
              accept="image/jpeg,image/jpg,image/png"
            />

            <div
              v-if="isProcessingFile"
              class="processing-indicator"
            >
              {{ processingMessage }}
            </div>


            <!-- Main selected file -->

            <div
              v-if="selectedFile"
              class="main-file"
            >

              <span>
                {{ selectedFile.name }}
              </span>

              <button
                type="button"
                @click="removeMainFile"
              >
                Remove
              </button>

            </div>


            <!-- Existing scan copy -->

            <div
              v-if="
                isEditMode &&
                existingFiles.length
              "
              class="existing-files"
            >

              <label>
                Existing Scan Copies:
              </label>

              <div
                v-for="(file, index) in existingFiles"
                :key="index"
                class="existing-file"
              >

                <span>
                  {{ getFilename(file) }}
                </span>

                <button
                  type="button"
                  @click="openExistingFile(file)"
                >
                  View
                </button>

              </div>

            </div>

          </div>


          <!-- ================================================= -->
          <!-- ADDITIONAL ATTACHMENTS -->
          <!-- ================================================= -->

          <div
            class="form-group"
            v-if="selectedFile"
          >

            <label>
              Attachments (Additional Pages):
            </label>

            <small class="attachment-help">
              The first image is used for OCR.
              Additional images are uploaded as attachments only
              and are not read by OCR.
            </small>

            <input
              ref="attachmentInput"
              type="file"
              multiple
              @change="handleMultipleFiles"
              accept="image/jpeg,image/jpg,image/png"
            />


            <!-- Attachment list -->

            <div
              v-if="selectedFiles.length"
              class="file-list"
            >

              <div
                v-for="(file, index) in selectedFiles"
                :key="index"
                class="file-item"
              >

                <span>
                  {{ file.name }}
                </span>

                <button
                  type="button"
                  @click="removeFile(index)"
                >
                  Remove
                </button>

              </div>

            </div>

          </div>


          <!-- ================================================= -->
          <!-- BUTTONS -->
          <!-- ================================================= -->

          <div class="modal-buttons">

            <button
              type="submit"
              :disabled="isProcessingFile"
            >
              {{ isEditMode ? 'Update' : 'Create' }}
            </button>

            <button
              type="button"
              @click="closeModal"
            >
              Cancel
            </button>

          </div>

        </form>

      </div>

    </div>

  </div>


  <!-- ===================================================== -->
  <!-- IMAGE VIEW MODAL -->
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
        :src="imageModalUrl"
        alt="Memo Scan Copy"
        class="modal-image"
      />

      <div class="image-modal-buttons">

        <button
          @click="downloadImage"
          class="download-btn"
        >
          Download
        </button>

        <button
          @click="closeImageModal"
          class="close-btn"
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


export default {

  props: {

    existingMemo: {
      type: Object,
      default: null
    }

  },


  data() {

    return {

      isModalOpen: false,

      isEditMode: false,


      // =====================================================
      // MEMO DATA
      // =====================================================

      memoData: {

        id: null,

        date: '',

        memo_addressee_type: '',

        memo_addressee: '',

        memo_thru: '',

        memo_from: '',

        subject: '',

        memo_scan_copy: null

      },


      // =====================================================
      // FILES
      // =====================================================

      // FIRST PAGE / MAIN SCAN
      selectedFile: null,

      // SECOND PAGE ONWARD / ATTACHMENTS
      selectedFiles: [],

      // EXISTING FILES FROM DATABASE
      existingFiles: [],


      // =====================================================
      // OCR
      // =====================================================

      isProcessingFile: false,

      processingMessage: '',

      // Kept internally only.
      // It is NOT displayed in the template.
      extractedText: '',


      // =====================================================
      // IMAGE VIEWER
      // =====================================================

      isImageModalOpen: false,

      imageModalUrl: '',

      currentFile: ''

    };

  },


  methods: {


    // =====================================================
    // CREATE MODAL
    // =====================================================

    openCreateModal() {

      this.isModalOpen = true;

      this.isEditMode = false;


      this.resetMemoData();

    },


    // =====================================================
    // EDIT MODAL
    // =====================================================

    openEditModal(memo) {

      this.isModalOpen = true;

      this.isEditMode = true;


      this.memoData = {

        id: memo.id || null,

        date: memo.date
          ? String(memo.date).substring(0, 10)
          : '',

        memo_addressee_type:
          memo.memo_addressee_type || '',

        memo_addressee:
          memo.memo_addressee || '',

        memo_thru:
          memo.memo_thru || '',

        memo_from:
          memo.memo_from || '',

        subject:
          memo.subject || '',

        memo_scan_copy:
          memo.memo_scan_copy || null

      };


      // =====================================================
      // EXISTING FILES
      // =====================================================

      if (Array.isArray(memo.memo_scan_copy)) {

        this.existingFiles = [
          ...memo.memo_scan_copy
        ];

      }

      else if (memo.memo_scan_copy) {

        this.existingFiles = [
          memo.memo_scan_copy
        ];

      }

      else {

        this.existingFiles = [];

      }


      this.selectedFile = null;

      this.selectedFiles = [];

    },


    // =====================================================
    // MAIN FILE / FIRST PAGE
    // =====================================================

    async handleFileUpload(event) {

      const files =
        Array.from(event.target.files || []);


      if (!files.length) {
        return;
      }


      // ONLY FIRST FILE IS THE MAIN SCAN
      this.selectedFile = files[0];


      // Reset attachments
      this.selectedFiles = [];


      // =====================================================
      // IMPORTANT:
      // If user selected multiple images in the FIRST input,
      // the first one is the reader.
      //
      // The rest automatically become attachments.
      // =====================================================

      if (files.length > 1) {

        this.selectedFiles =
          files.slice(1);

      }


      // =====================================================
      // OCR ONLY THE FIRST IMAGE
      // =====================================================

      await this.readFirstImage(
        this.selectedFile
      );

    },


    // =====================================================
    // ADDITIONAL FILES
    // =====================================================

    handleMultipleFiles(event) {

      const files =
        Array.from(event.target.files || []);


      if (!files.length) {
        return;
      }


      // These files are NEVER sent to OCR.
      this.selectedFiles = [
        ...this.selectedFiles,
        ...files
      ];

    },


    // =====================================================
    // REMOVE MAIN FILE
    // =====================================================

    removeMainFile() {

      this.selectedFile = null;

      this.selectedFiles = [];

      this.extractedText = '';

      this.processingMessage = '';

      if (this.$refs.mainFileInput) {

        this.$refs.mainFileInput.value = '';

      }

      if (this.$refs.attachmentInput) {

        this.$refs.attachmentInput.value = '';

      }

    },


    // =====================================================
    // REMOVE ATTACHMENT
    // =====================================================

    removeFile(index) {

      this.selectedFiles.splice(
        index,
        1
      );

    },


    // =====================================================
    // OCR FIRST IMAGE ONLY
    // =====================================================

    async readFirstImage(file) {

      if (!file) {
        return;
      }


      // Only images allowed
      if (!file.type.startsWith('image/')) {

        alert(
          'Please upload an image file only (JPG, JPEG, or PNG).'
        );

        this.selectedFile = null;

        return;

      }


      this.isProcessingFile = true;

      this.processingMessage =
        'READING FIRST PAGE...';


      try {

        // ===================================================
        // TESSERACT
        // ===================================================

        const {
          createWorker
        } = await import('tesseract.js');


        const worker =
          await createWorker('eng');


        const result =
          await worker.recognize(file);


        const text =
          result?.data?.text || '';


        await worker.terminate();


        // Store internally only.
        // It is NOT shown in the UI.
        this.extractedText = text;


        console.log(
          'OCR FIRST PAGE:',
          text
        );


        this.processingMessage =
          'EXTRACTING MEMO INFORMATION...';


        // ===================================================
        // PARSE OCR
        // ===================================================

        this.parseMemoOCR(text);


        this.processingMessage =
          'DONE READING FIRST PAGE.';


        // Small delay so user sees completion
        await new Promise(
          resolve =>
            setTimeout(resolve, 500)
        );


      }

      catch (error) {

        console.error(
          'OCR failed:',
          error
        );


        alert(
          'Failed to read the image. Please enter the fields manually.'
        );

      }

      finally {

        this.isProcessingFile = false;

        this.processingMessage = '';

      }

    },


    // =====================================================
    // OCR PARSER
    // =====================================================

    parseMemoOCR(rawText) {

      if (!rawText) {
        return;
      }


      // =====================================================
      // NORMALIZE OCR
      // =====================================================

      let text =
        rawText
          .replace(/\r/g, '\n')
          .replace(/[|]/g, 'I')
          .replace(/[“”"]/g, '')
          .replace(/\t/g, ' ')
          .replace(/[ ]{2,}/g, ' ')
          .trim();


      console.log(
        'NORMALIZED OCR:',
        text
      );


      // =====================================================
      // CLEAN COMMON OCR GARBAGE
      // =====================================================

      // Example:
      // "SUBJECT $ SUBMISSION"
      // becomes:
      // "SUBJECT SUBMISSION"

      text = text.replace(
        /\b(SUBJECT|FROM|THRU|TO|FOR|DATE)\s*[$#:;.,-]+\s*/gi,
        '$1 '
      );


      // =====================================================
      // CREATE LINE ARRAY
      // =====================================================

      const lines =
        text
          .split(/\n+/)
          .map(line =>
            line
              .replace(/\s+/g, ' ')
              .trim()
          )
          .filter(Boolean);


      console.log(
        'OCR LINES:',
        lines
      );


      // =====================================================
      // GET SECTION AFTER A LABEL
      // =====================================================

      const getSection = (
        labels,
        stopLabels
      ) => {

        const labelPattern =
          labels.join('|');

        const stopPattern =
          stopLabels.join('|');


        const regex =
          new RegExp(
            `(?:^|\\n)\\s*(?:${labelPattern})\\s*[:$#;.,-]?\\s*([\\s\\S]*?)(?=\\n\\s*(?:${stopPattern})\\b|$)`,
            'i'
          );


        const match =
          text.match(regex);


        if (!match) {
          return '';
        }


        return match[1]
          .replace(/\s+/g, ' ')
          .trim();

      };


      // =====================================================
      // TO
      // =====================================================

      let toValue =
        getSection(
          ['TO'],
          ['FROM', 'THRU', 'FOR', 'SUBJECT', 'DATE']
        );


      // =====================================================
      // FOR
      // =====================================================

      let forValue =
        getSection(
          ['FOR'],
          ['FROM', 'THRU', 'TO', 'SUBJECT', 'DATE']
        );


      // =====================================================
      // THRU
      // =====================================================

      let thruValue =
        getSection(
          ['THRU', 'THROUGH'],
          ['FROM', 'TO', 'FOR', 'SUBJECT', 'DATE']
        );


      // =====================================================
      // FROM
      // =====================================================

      let fromValue =
        getSection(
          ['FROM'],
          ['TO', 'FOR', 'THRU', 'THROUGH', 'SUBJECT', 'DATE']
        );


      // =====================================================
      // SUBJECT
      // =====================================================

      let subjectValue =
        getSection(
          ['SUBJECT'],
          ['TO', 'FOR', 'THRU', 'THROUGH', 'FROM', 'DATE']
        );


      // =====================================================
      // DATE
      // =====================================================

      let dateValue =
        getSection(
          ['DATE'],
          ['TO', 'FOR', 'THRU', 'THROUGH', 'FROM', 'SUBJECT']
        );


      console.log(
        'TO:',
        toValue
      );

      console.log(
        'FOR:',
        forValue
      );

      console.log(
        'THRU:',
        thruValue
      );

      console.log(
        'FROM:',
        fromValue
      );

      console.log(
        'SUBJECT:',
        subjectValue
      );

      console.log(
        'DATE:',
        dateValue
      );


      // =====================================================
      // HANDLE OCR WHERE TO AND FOR ARE MESSED TOGETHER
      // =====================================================

      /*
        Example OCR:

        TO t All Personnel
        This Office
        FROM BR The Regional Director

        If OCR sees "TO t", clean it.
      */

      toValue =
        this.cleanOCRValue(toValue);

      forValue =
        this.cleanOCRValue(forValue);

      thruValue =
        this.cleanOCRValue(thruValue);

      fromValue =
        this.cleanOCRValue(fromValue);

      subjectValue =
        this.cleanOCRValue(subjectValue);


      // =====================================================
      // DETERMINE TO / FOR
      // =====================================================

      if (toValue) {

        this.memoData.memo_addressee_type =
          'TO';

        this.memoData.memo_addressee =
          toValue;

      }

      else if (forValue) {

        this.memoData.memo_addressee_type =
          'FOR';

        this.memoData.memo_addressee =
          forValue;

      }


      // =====================================================
      // THRU
      // =====================================================

      if (thruValue) {

        this.memoData.memo_thru =
          thruValue;

      }


      // =====================================================
      // FROM
      // =====================================================

      if (fromValue) {

        this.memoData.memo_from =
          fromValue;

      }


      // =====================================================
      // SUBJECT
      // =====================================================

      if (subjectValue) {

        this.memoData.subject =
          subjectValue;

      }


      // =====================================================
      // DATE
      // =====================================================

      const parsedDate =
        this.parseOCRDate(dateValue, text);


      if (parsedDate) {

        this.memoData.date =
          parsedDate;

      }

    },


    // =====================================================
    // CLEAN OCR FIELD
    // =====================================================

    cleanOCRValue(value) {

      if (!value) {
        return '';
      }


      let cleaned =
        value
          .replace(/\s+/g, ' ')
          .trim();


      // Remove common OCR junk after labels
      cleaned =
        cleaned.replace(
          /^[tT]\s+/,
          ''
        );


      cleaned =
        cleaned.replace(
          /^[bB][rR]\s+/,
          ''
        );


      cleaned =
        cleaned.replace(
          /^[\$#;:.,-]+\s*/,
          ''
        );


      return cleaned.trim();

    },


    // =====================================================
    // PARSE DATE
    // =====================================================

    parseOCRDate(value, fullText) {

      let dateText =
        value || '';


      // =====================================================
      // SEARCH DATE FIELD
      // =====================================================

      let match =
        dateText.match(
          /(?:january|february|march|april|may|june|july|august|september|october|november|december)\s+\d{1,2}(?:,\s*|\s+)\d{4}/i
        );


      if (match) {

        return this.convertToInputDate(
          match[0]
        );

      }


      // =====================================================
      // MM/DD/YYYY
      // =====================================================

      match =
        dateText.match(
          /\b(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})\b/
        );


      if (match) {

        const month =
          String(match[1]).padStart(2, '0');

        const day =
          String(match[2]).padStart(2, '0');

        const year =
          match[3];


        return `${year}-${month}-${day}`;

      }


      // =====================================================
      // OCR SOMETIMES MESSES UP THE DATE
      //
      // Example:
      // DATE 3 2026. July 8
      //
      // We try to detect:
      // July 8 2026
      // =====================================================

      match =
        fullText.match(
          /\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2})(?:[,\s.]+)(\d{4})\b/i
        );


      if (match) {

        return this.convertToInputDate(
          `${match[1]} ${match[2]} ${match[3]}`
        );

      }


      return '';

    },


    // =====================================================
    // CONVERT DATE TO YYYY-MM-DD
    // =====================================================

    convertToInputDate(dateString) {

      const date =
        new Date(dateString);


      if (isNaN(date.getTime())) {

        return '';

      }


      const year =
        date.getFullYear();


      const month =
        String(
          date.getMonth() + 1
        ).padStart(2, '0');


      const day =
        String(
          date.getDate()
        ).padStart(2, '0');


      return `${year}-${month}-${day}`;

    },


    // =====================================================
    // SAVE MEMO
    // =====================================================

    async saveMemo() {

      try {

        const formData =
          new FormData();


        // ===================================================
        // MEMO FIELDS
        // ===================================================

        formData.append(
          'date',
          this.memoData.date
        );


        formData.append(
          'memo_addressee_type',
          this.memoData.memo_addressee_type
        );


        formData.append(
          'memo_addressee',
          this.memoData.memo_addressee
        );


        formData.append(
          'memo_thru',
          this.memoData.memo_thru || ''
        );


        formData.append(
          'memo_from',
          this.memoData.memo_from
        );


        formData.append(
          'subject',
          this.memoData.subject
        );


        // ===================================================
        // FIRST IMAGE
        //
        // MAIN SCAN / OCR PAGE
        // ===================================================

        if (this.selectedFile) {

          formData.append(
            'memo_scan_copy[]',
            this.selectedFile
          );

        }


        // ===================================================
        // ADDITIONAL IMAGES
        //
        // THESE ARE NOT OCR'D
        // ===================================================

        this.selectedFiles.forEach(
          file => {

            formData.append(
              'memo_scan_copy[]',
              file
            );

          }
        );


        // ===================================================
        // DEBUG
        // ===================================================

        console.log(
          'Saving memo...'
        );

        console.log(
          'Main scan:',
          this.selectedFile?.name
        );

        console.log(
          'Attachments:',
          this.selectedFiles.map(
            file => file.name
          )
        );


        let response;


        // ===================================================
        // UPDATE
        // ===================================================

        if (this.isEditMode) {

          response =
            await axios.post(

              `${API_BASE_URL}/memo/update/${this.memoData.id}`,

              formData,

              {
                headers: {
                  'Content-Type':
                    'multipart/form-data'
                }
              }

            );

        }


        // ===================================================
        // CREATE
        // ===================================================

        else {

          response =
            await axios.post(

              `${API_BASE_URL}/memo`,

              formData,

              {
                headers: {
                  'Content-Type':
                    'multipart/form-data'
                }
              }

            );

        }


        console.log(
          'Memo saved:',
          response.data
        );


        this.$emit(
          'saved',
          response.data
        );


        this.closeModal();

      }

      catch (error) {

        console.error(
          'Error saving Memo:',
          error
        );


        if (
          error.response &&
          error.response.data
        ) {

          console.error(
            'Server response:',
            error.response.data
          );

        }


        alert(
          'Failed to save Memo. Check console.'
        );

      }

    },


    // =====================================================
    // OPEN EXISTING FILE
    // =====================================================

    openExistingFile(filename) {

      this.currentFile =
        this.getFilename(filename);


      this.imageModalUrl =
        `${API_BASE_URL}/storage/Memo/${encodeURIComponent(this.currentFile)}`;


      this.isImageModalOpen = true;

    },


    // =====================================================
    // GET FILENAME
    // =====================================================

    getFilename(file) {

      if (!file) {
        return '';
      }


      if (typeof file === 'string') {

        return file;

      }


      if (typeof file === 'object') {

        return (
          file.filename ||
          file.file ||
          file.name ||
          file.path ||
          ''
        );

      }


      return '';

    },


    // =====================================================
    // DOWNLOAD
    // =====================================================

    async downloadImage() {

      try {

        const response =
          await fetch(
            this.imageModalUrl
          );


        const blob =
          await response.blob();


        const link =
          document.createElement('a');


        link.href =
          URL.createObjectURL(blob);


        link.download =
          this.currentFile ||
          'memo-scan.jpg';


        document.body.appendChild(
          link
        );


        link.click();


        document.body.removeChild(
          link
        );


        URL.revokeObjectURL(
          link.href
        );

      }

      catch (error) {

        console.error(
          'Error downloading file:',
          error
        );

      }

    },


    // =====================================================
    // CLOSE IMAGE MODAL
    // =====================================================

    closeImageModal() {

      this.isImageModalOpen = false;

      this.imageModalUrl = '';

      this.currentFile = '';

    },


    // =====================================================
    // CLOSE MAIN MODAL
    // =====================================================

    closeModal() {

      this.isModalOpen = false;

      this.selectedFile = null;

      this.selectedFiles = [];

      this.existingFiles = [];

      this.extractedText = '';

      this.processingMessage = '';

      this.isProcessingFile = false;


      this.memoData = {

        id: null,

        date: '',

        memo_addressee_type: '',

        memo_addressee: '',

        memo_thru: '',

        memo_from: '',

        subject: '',

        memo_scan_copy: null

      };

    },


    // =====================================================
    // RESET MEMO
    // =====================================================

    resetMemoData() {

      this.memoData = {

        id: null,

        date: '',

        memo_addressee_type: '',

        memo_addressee: '',

        memo_thru: '',

        memo_from: '',

        subject: '',

        memo_scan_copy: null

      };


      this.selectedFile = null;

      this.selectedFiles = [];

      this.existingFiles = [];

      this.extractedText = '';

      this.processingMessage = '';

      this.isProcessingFile = false;

    }

  }

};

</script>


<style scoped>

body {

  font-family:
    'Roboto',
    sans-serif;

  background-color:
    #f4f7fc;

  margin: 0;

  padding: 0;

}


.outer {

  display: flex;

  justify-content: center;

}


/* ===================================================== */
/* MAIN MODAL */
/* ===================================================== */

.modal {

  position: fixed;

  top: 0;

  left: 0;

  width: 100%;

  height: 100%;

  background-color:
    rgba(0, 0, 0, 0.5);

  display: flex;

  justify-content: center;

  align-items: center;

  z-index: 999;

}


.modal-content {

  width: 90%;

  max-width: 750px;

  max-height: 90vh;

  overflow-y: auto;

  background:
    linear-gradient(
      180deg,
      #f0c36d,
      #b8860b
    );

  padding: 20px;

  border-radius: 15px;

  box-shadow:
    0 8px 30px
    rgba(0, 0, 0, 0.1);

  border:
    2px solid #000;

  position: relative;

}


/* ===================================================== */
/* FORM */
/* ===================================================== */

.form-row {

  display: flex;

  flex-wrap: wrap;

  gap: 20px;

}


.form-group {

  flex: 1;

  min-width: 200px;

  margin-bottom: 20px;

}


label {

  font-size: 14px;

  font-weight: bold;

  color: #000;

  margin-bottom: 8px;

  display: block;

}


input,
select,
textarea {

  width: 100%;

  padding: 10px;

  font-size: 14px;

  border:
    1px solid #ccc;

  border-radius: 8px;

  box-sizing: border-box;

  transition:
    all 0.3s ease;

}


input:focus,
select:focus,
textarea:focus {

  border-color:
    #007bff;

  box-shadow:
    0 0 5px
    rgba(0, 123, 255, 0.4);

  outline: none;

}


/* ===================================================== */
/* PROCESSING */
/* ===================================================== */

.processing-indicator {

  margin-top: 8px;

  color:
    #007bff;

  font-weight:
    bold;

  font-size:
    14px;

}


/* ===================================================== */
/* ATTACHMENT HELP */
/* ===================================================== */

.attachment-help {

  display: block;

  margin-bottom: 10px;

  color:
    #333;

  font-size:
    12px;

  font-style:
    italic;

}


/* ===================================================== */
/* MAIN FILE */
/* ===================================================== */

.main-file {

  display: flex;

  justify-content:
    space-between;

  align-items:
    center;

  gap: 10px;

  margin-top: 10px;

  padding: 10px;

  background:
    rgba(255,255,255,0.75);

  border:
    1px solid #ccc;

  border-radius:
    6px;

}


.main-file button {

  background:
    #000;

  color:
    white;

  border:
    none;

  padding:
    5px 10px;

  border-radius:
    4px;

  cursor:
    pointer;

}


/* ===================================================== */
/* FILE LIST */
/* ===================================================== */

.file-list {

  margin-top:
    10px;

}


.file-item {

  display:
    flex;

  align-items:
    center;

  justify-content:
    space-between;

  gap:
    10px;

  background:
    rgba(255,255,255,0.75);

  padding:
    8px;

  border-radius:
    6px;

  margin-bottom:
    5px;

}


.file-item button,
.existing-file button {

  background:
    #000;

  color:
    white;

  border:
    none;

  padding:
    5px 10px;

  border-radius:
    4px;

  cursor:
    pointer;

}


/* ===================================================== */
/* EXISTING FILES */
/* ===================================================== */

.existing-files {

  margin-top:
    15px;

}


.existing-file {

  display:
    flex;

  justify-content:
    space-between;

  align-items:
    center;

  gap:
    10px;

  background:
    rgba(255,255,255,0.7);

  padding:
    8px;

  margin-bottom:
    5px;

  border-radius:
    6px;

}


/* ===================================================== */
/* BUTTONS */
/* ===================================================== */

.modal-buttons {

  margin-top:
    10px;

  display:
    flex;

  justify-content:
    center;

  gap:
    10px;

}


.modal-buttons button {

  padding:
    18px 40px;

  font-size:
    18px;

  font-weight:
    700;

  background-color:
    #000;

  color:
    white;

  border:
    solid black 2px;

  border-radius:
    10px;

  cursor:
    pointer;

  transition:
    background-color 0.3s ease,
    transform 0.3s ease;

  box-shadow:
    0 10px 30px
    rgba(243,156,18,0.3);

  font-family:
    'Playfair Display',
    serif;

}


.modal-buttons button:hover {

  background-color:
    #6d6c6c;

  transform:
    translateY(-3px);

}


.modal-buttons button:disabled {

  opacity:
    0.5;

  cursor:
    not-allowed;

  transform:
    none;

}


/* ===================================================== */
/* IMAGE MODAL */
/* ===================================================== */

.image-modal {

  position:
    fixed;

  top:
    0;

  left:
    0;

  width:
    100%;

  height:
    100%;

  background-color:
    rgba(0,0,0,0.8);

  display:
    flex;

  justify-content:
    center;

  align-items:
    center;

  z-index:
    2000;

}


.image-modal-content {

  position:
    relative;

  max-width:
    90%;

  max-height:
    90%;

  background:
    white;

  border-radius:
    8px;

  padding:
    20px;

  box-shadow:
    0 4px 8px
    rgba(0,0,0,0.2);

}


.modal-image {

  display:
    block;

  width:
    auto;

  height:
    auto;

  max-width:
    85vw;

  max-height:
    75vh;

  object-fit:
    contain;

  border-radius:
    8px;

}


/* ===================================================== */
/* IMAGE BUTTONS */
/* ===================================================== */

.image-modal-buttons {

  display:
    flex;

  justify-content:
    center;

  gap:
    12px;

  margin-top:
    15px;

}


.download-btn {

  background:
    #007bff;

  color:
    white;

  border:
    none;

  padding:
    10px 18px;

  border-radius:
    6px;

  cursor:
    pointer;

}


.close-btn {

  background:
    #6c757d;

  color:
    white;

  border:
    none;

  padding:
    10px 18px;

  border-radius:
    6px;

  cursor:
    pointer;

}


/* ===================================================== */
/* MOBILE */
/* ===================================================== */

@media screen and (max-width: 768px) {

  .form-row {

    flex-direction:
      column;

  }


  .form-group {

    width:
      100%;

  }


  .modal-content {

    width:
      95%;

    max-height:
      95vh;

    padding:
      15px;

  }


  .modal-buttons {

    flex-direction:
      column;

  }


  .modal-buttons button {

    width:
      100%;

  }


  .image-modal-content {

    width:
      90%;

    padding:
      10px;

  }


  .modal-image {

    max-width:
      100%;

    max-height:
      75vh;

  }

}

</style>