<template>
  <div class="title">
    <div class="navigationz">
      <p class="headerzz">
        Accomplishment Reports
      </p>

      <button
        class="add-button"
        @click="openForm"
      >
        Add Report
      </button>
    </div>
  </div>

  <!-- TABLE -->

  <Table
    v-if="!showForm"
    ref="table"
    @edit-report="openEditForm"
  />

  <!-- FORM -->

  <Form
    v-if="showForm"
    ref="form"
    :report-id="editingReportId"
    @saved="handleFormSaved"
    @cancel="closeForm"
  />
</template>

<script>
import Form from "./Form.vue";
import Table from "./Table.vue";

export default {
  name: "Dash",

  components: {
    Form,
    Table,
  },

  data() {
    return {
      /*
       * false = Table
       * true  = Form
       */

      showForm: false,

      /*
       * null = ADD
       * ID   = UPDATE
       */

      editingReportId: null,
    };
  },

  methods: {
    /*
    |--------------------------------------------------------------------------
    | ADD REPORT
    |--------------------------------------------------------------------------
    */

    openForm() {
      /*
       * Very important:
       *
       * null means the Form is creating
       * a NEW report.
       */

      this.editingReportId = null;

      this.showForm = true;

      this.$nextTick(() => {
        if (this.$refs.form) {
          this.$refs.form.openModal();
        }
      });
    },

    /*
    |--------------------------------------------------------------------------
    | UPDATE REPORT
    |--------------------------------------------------------------------------
    */

    openEditForm(reportId) {
      /*
       * Store the report ID.
       *
       * The Form will receive this:
       *
       * :report-id="editingReportId"
       */

      this.editingReportId = reportId;

      this.showForm = true;

      this.$nextTick(() => {
        if (this.$refs.form) {
          this.$refs.form.openModal();
        }
      });
    },

    /*
    |--------------------------------------------------------------------------
    | CLOSE FORM
    |--------------------------------------------------------------------------
    */

    closeForm() {
      this.showForm = false;

      /*
       * Clear the ID so the next Add
       * opens a completely new form.
       */

      this.editingReportId = null;
    },

    /*
    |--------------------------------------------------------------------------
    | FORM SAVED
    |--------------------------------------------------------------------------
    */

    async handleFormSaved(response) {
      console.log(
        "Report saved:",
        response
      );

      /*
       * Close Form
       */

      this.showForm = false;

      /*
       * Clear edit ID
       */

      this.editingReportId = null;

      /*
       * Wait for Table to come back.
       */

      await this.$nextTick();

      /*
       * Reload the table from the beginning.
       */

      if (this.$refs.table) {
        await this.$refs.table.loadReports(true);
      }
    },
  },
};
</script>

<style scoped></style>
