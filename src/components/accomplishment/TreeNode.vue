<template>
  <div class="tree-node">
    <!-- NODE ROW -->
    <div
      class="node-row"
      :class="{ selected: selectedKey === nodeKey }"
      @click="selectNode"
      @mousedown="startLongPress"
      @mouseup="cancelLongPress"
      @mouseleave="cancelLongPress"
      @touchstart="startLongPress"
      @touchend="cancelLongPress"
    >
      <span class="icon">
        <span v-if="node.type === 'employee'"> 👤 </span> 

        <span v-else-if="node.type === 'folder'"> 📁 </span>

        <span v-else> 📄 </span>
      </span>

      <span class="node-name">
        {{ node.name }}
        <span v-if="node.children && node.children.length" class="count" :class="{'status-complete': node.status === 'complete','status-incomplete': node.status === 'incomplete'}">
          ({{ node.type === 'employee' ? node.childcount : node.children.length }})
        </span>
        <span v-if="node.type !== 'employee' && node.type !== 'folder'" class="count" :class="{'status-complete': node.status === 'complete','status-incomplete': node.status === 'incomplete'}">
          ⦿
        </span>
      </span>
    </div>

    <!-- CHILDREN -->

    <div
      v-if="expanded && node.children && node.children.length"
      class="children"
    >
      <TreeNode
        v-for="child in node.children"
        :key="makeKey(child)"
        :node="child"
        :selected-key="selectedKey"
        @select="$emit('select', $event)"
        @upload="$emit('upload', $event)"
      />
    </div>
  </div>
<otherdocuments v-if="opensesame"
    :name-id="nameId"
    @close="closesesame"
/>
</template>

<script>
import otherdocuments from './otherdocuments.vue';
import { useAuthStore } from "../../store/auth";
export default {
  name: "TreeNode",

  props: {
    node: {
      type: Object,
      required: true,
    },

    selectedKey: {
      default: null,
    },
  },
  components: {
    otherdocuments
  },

  data() {
    const authStore = useAuthStore();
    return {
      nameId: authStore.name_id,
      expanded: false,
      longPressTimer: null,
      longPressTriggered: false,
      opensesame: false,
    };
  },

  computed: {
    nodeKey() {
      return this.makeKey(this.node);
    },
  },
  methods: {
    makeKey(node) {
      /*
          Prevent null id problem
        */

      if (node.id !== null && node.id !== undefined && node.id !== "") {
        return `${node.type}-${node.id}`;
      }

      return `${node.type}-${node.name}`;
    },

    selectNode() {
      if (this.node.type === "folder" || this.node.type === "employee") {
        this.expanded = !this.expanded;
        

        return;
      }

      // send original object
      this.$emit("select", this.node);
    },
    
  // START HOLD
  startLongPress(event) {
    // Don't start long press for right mouse button
    if (event.button === 2) {
      return;
    }

    this.longPressTimer = setTimeout(() => {
      if (this.node.name === "Other Documents") {
        this.opensesame = true
      }
    }, 500);
  },

  // CANCEL HOLD
  cancelLongPress() {
    clearTimeout(this.longPressTimer);
    this.longPressTimer = null;
  },
  closesesame(){
    this.opensesame = false
  }
  },
};
</script>

<style scoped>
.tree-node {
  font-size: 14px;
}

.node-row {
  display: flex;

  align-items: center;

  gap: 8px;

  padding: 8px 12px;

  cursor: pointer;

  border-radius: 4px;
}

.node-row:hover {
  background: #f2f2f2;
}

.node-row.selected {
  background: #bfdbfe !important;

  color: #000;
}

.icon {
  width: 25px;
}

.node-name {
  flex: 1;

  white-space: nowrap;
}

.count {
  color: #777;

  font-size: 12px;

  margin-left: 4px;
}
.status-complete {
  color: #28a745;
}

.status-incomplete {
  color: #dc3545;
}

.children {
  margin-left: 20px;
}
</style>
