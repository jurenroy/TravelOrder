<template>
  <div class="card mb-3 shadow-sm">
    <div
      class="card-header bg-primary text-white"
      style="cursor: pointer"
      @click="employee.open = !employee.open"
    >
      <strong>
        <span v-if="employee.open"> 📂 </span>

        <span v-else> 📁 </span>

        {{ employee.name }}
      </strong>
    </div>

    <div class="card-body" v-show="employee.open">
      <table class="table table-bordered table-hover">
        <thead class="thead-light">
          <tr>
            <th width="30%">Document</th>

            <th width="30%">Actions</th>

            <th width="15%">Status</th>

            <th>Remarks</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(doc, index) in employee.documents" :key="index">
            <td>
              {{ doc.title }}
            </td>

            <td>
              <button
                v-if="doc.hasView"
                class="btn btn-sm btn-info mr-2"
                @click="viewDocument(doc)"
              >
                View
              </button>

              <button
                v-if="doc.hasUpload"
                class="btn btn-sm btn-success"
                @click="uploadDocument(doc)"
              >
                Upload
              </button>
            </td>

            <td>
              <span class="badge" :class="badgeClass(doc.status)">
                {{ doc.status }}
              </span>
            </td>

            <td>
              {{ doc.remarks }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    employee: Object,
  },

  methods: {
    badgeClass(status) {
      if (status == "Complete") {
        return "badge-success";
      }

      if (status == "Pending") {
        return "badge-warning";
      }

      if (status == "Missing") {
        return "badge-danger";
      }

      return "badge-secondary";
    },

    viewDocument(doc) {
      alert("Viewing " + doc.title);
    },

    uploadDocument(doc) {
      alert("Upload " + doc.title);
    },
  },
};
</script>
