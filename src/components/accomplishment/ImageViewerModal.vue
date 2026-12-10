<template>
  <div class="image-modal" @click="close">
    <div class="image-modal-content" @click.stop>
      <img :src="imageUrl" class="modal-image" />

      <div class="image-buttons notprintable">
        <button v-if="showNavigation" @click="prev" :disabled="index === 0">
          Prev
        </button>

        <button
          v-if="showNavigation"
          @click="next"
          :disabled="index === images.length - 1"
        >
          Next
        </button>

        <button @click="print">Print</button>

        <button @click="close">Close</button>
      </div>

      <div v-if="showNavigation" class="counter notprintable">
        {{ index + 1 }} / {{ images.length }}
      </div>
    </div>
  </div>
</template>

<script>
import { API_BASE_URL } from '@/config';

export default {
  name: "ImageViewer",

  props: {
    images: {
      type: [Array, String],
      required: true,
    },

    folder: {
      type: String,
      default: "RSO",
    },
  },

  data() {
    return {
      index: 0,
    };
  },

  computed: {
    imageList() {
      if (Array.isArray(this.images)) {
        return this.images;
      }

      return [this.images];
    },

    showNavigation() {
      return this.imageList.length > 1;
    },

    imageUrl() {
      return `${API_BASE_URL}/storage/${this.folder}/${this.imageList[this.index]}`;
    },
  },

  methods: {
    next() {
      if (this.index < this.imageList.length - 1) {
        this.index++;
      }
    },

    prev() {
      if (this.index > 0) {
        this.index--;
      }
    },

    close() {
      this.$emit("close");
    },

    print() {
      window.print();
    },
  },
};
</script>
<style scoped>
.image-modal {
  position: fixed;

  inset: 0;

  background: rgba(0, 0, 0, 0.7);

  display: flex;

  align-items: center;

  justify-content: center;

  z-index: 999999;
}

.image-modal-content {
  background: white;

  padding: 20px;

  max-width: 90vw;

  max-height: 90vh;

  border-radius: 15px;

  display: flex;

  flex-direction: column;

  align-items: center;
}

/* IMAGE */

.modal-image {
  max-width: 80vw;

  max-height: 75vh;

  object-fit: contain;

  display: block;
}

/* BUTTONS */

.image-buttons {
  display: flex;

  gap: 10px;

  margin-top: 15px;
}

.image-buttons button {
  padding: 8px 18px;

  border: none;

  border-radius: 8px;

  background: #0d6efd;

  color: white;

  cursor: pointer;
}

.image-buttons button:disabled {
  opacity: 0.5;

  cursor: not-allowed;
}

.image-buttons button:hover:not(:disabled) {
  background: #0b5ed7;
}

/* COUNTER */

.counter {
  margin-top: 10px;

  color: #64748b;

  font-size: 14px;
}

/* PRINT */

@media print {
  @page {
    margin: 0;
  }

  body {
    margin: 0;
  }

  .notprintable {
    display: none !important;
  }

  .image-modal {
    position: static;

    width: 100%;

    height: auto;

    background: white;

    display: block;
  }

  .image-modal-content {
    width: 100%;

    height: auto;

    max-width: none;

    max-height: none;

    padding: 0;

    margin: 0;

    border-radius: 0;

    background: white;

    display: flex;

    justify-content: center;

    align-items: center;
  }

  .modal-image {
    width: auto;

    height: auto;

    max-width: 100%;

    max-height: 100vh;

    object-fit: contain;
  }
}
</style>
