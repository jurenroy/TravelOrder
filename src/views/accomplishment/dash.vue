<template>
  <div class="accomplishment-dashboard">
    <!-- TOOLBAR -->
    <Toolbar @filter="applyFilters" />

    <!-- EXPLORER -->
    <div class="workspace">
      <Explorer
        :items="documents"
        @select="selectDocument"
        @action="executeAction"
        @upload="uploadFile"
        @uploaded="loadDocuments"
      />
    </div>
  </div>
</template>

<script>
import Toolbar from "@/components/accomplishment/Toolbar.vue";
import Explorer from "@/components/accomplishment/Explorer.vue";

import { useAuthStore } from "../../store/auth";
import axios from "axios";
import { API_BASE_URL } from "@/config";

export default {
  name: "AccomplishmentDash",

  components: {
    Toolbar,
    Explorer,
  },

  data() {
    const authStore = useAuthStore();

    return {
      nameId: authStore.name_id,

      // NO SAMPLE DATA ANYMORE
      rawdocuments: [],
      documents: [],

      selectedDocument: null,

      filters: {
        month: new Date().toISOString().substring(0, 7),

        cutoff: "all",

        employee_ids: null,

        search: "",
      },
    };
  },

  mounted() {
    this.loadDocuments();
  },
  watch: {
    async "filters.month"(newVal, oldVal) {
      console.log("Month:", newVal);
      await this.loadDocuments();
    },

    async "filters.cutoff"(newVal, oldVal) {
      console.log("Cutoff:", newVal);
      await this.loadDocuments();
    },
  },

  methods: {
    async loadDocuments() {
      console.log(this.filters.cutoff);
      try {
        const response = await axios.get(
          `${API_BASE_URL}/monthly_submission/${this.nameId}`,
          {
            params: {
              month: this.filters.month,
              cutoff: this.filters.cutoff,
            },
          }
        );

        console.log("MONTHLY SUBMISSION:", response.data);

        this.rawdocuments = response.data.data ?? response.data;

        this.documents = this.rawdocuments;
      } catch (error) {
        console.error("Failed loading accomplishment", error);

        this.rawdocuments = [];
        this.documents = [];
      }
    },

    async applyFilters(filters) {
      this.filters = {
        ...this.filters,
        ...filters,
      };

      let result = [...this.rawdocuments];

      if (this.filters.employee_ids && this.filters.employee_ids.length) {
        result = result.filter((doc) =>
          this.filters.employee_ids.some((name) =>
            doc.name.toLowerCase().includes(name.toLowerCase())
          )
        );
      }

      this.documents = result;
    },

    selectDocument(document) {
      this.selectedDocument = document;
    },

    executeAction(payload) {
      console.log("ACTION", payload);

      switch (payload.action) {
        case "view_pdf":
          this.openFile(payload.document);

          break;

        case "approve":
          this.approve(payload.document);

          break;

        case "cancel":
          this.cancel(payload.document);

          break;

        default:
          console.log("Unhandled", payload.action);
      }
    },

    openFile(document) {
      if (!document?.data) return;

      const file = document.data.pdf ?? document.data.file;

      if (file) {
        window.open("/storage/documents/" + file, "_blank");
      }
    },

    approve(document) {
      console.log("approve", document);
    },

    cancel(document) {
      console.log("cancel", document);
    },

    uploadFile(folder) {
      console.log("upload", folder);
    },
  },
};
</script>
