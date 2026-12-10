<template>
    <div class="other-attachment-classname">

        <!-- Open Modal Button -->
        <button
            type="button"
            class="btn btn-primary"
            @click="openAttachmentModal"
        >
            Add Other Attachment
        </button>


        <!-- Modal -->
        <div
            v-if="showAttachmentModal"
            class="other-attachment-classname__modal-overlay"
            @click.self="closeAttachmentModal"
        >

            <div class="other-attachment-classname__modal">

                <!-- Header -->
                <div class="other-attachment-classname__modal-header">

                    <h5>
                        Add Other Attachment
                    </h5>

                    <button
                        type="button"
                        class="other-attachment-classname__close"
                        @click="closeAttachmentModal"
                    >
                        ×
                    </button>

                </div>


                <!-- Body -->
                <div class="other-attachment-classname__modal-body">

                    <!-- Date -->
                    <div class="other-attachment-classname__field">

                        <label>
                            Start Date
                        </label>

                        <input
                            v-model="form.date"
                            type="date"
                            class="other-attachment-classname__input"
                        />

                        <small
                            v-if="errors.date"
                            class="other-attachment-classname__error"
                        >
                            {{ errors.date[0] }}
                        </small>

                    </div>
                    <div class="other-attachment-classname__field">

                        <label>
                           End Date (optional if only 1 day)
                        </label>

                        <input
                            v-model="form.date_end"
                            type="date"
                            class="other-attachment-classname__input"
                        />

                        <small
                            v-if="errors.date_end"
                            class="other-attachment-classname__error"
                        >
                            {{ errors.date_end[0] }}
                        </small>

                    </div>


                    <!-- Subject -->
                    <div class="other-attachment-classname__field">

                        <label>
                            Subject
                        </label>

                        <input
                            v-model="form.subject"
                            type="text"
                            class="other-attachment-classname__input"
                            placeholder="Enter subject"
                        />

                        <small
                            v-if="errors.subject"
                            class="other-attachment-classname__error"
                        >
                            {{ errors.subject[0] }}
                        </small>

                    </div>


                    <!-- File -->
                    <div class="other-attachment-classname__field">

                        <label>
                            File
                        </label>

                        <input
                            ref="fileInput"
                            type="file"
                            class="other-attachment-classname__input"
                            @change="handleFileChange"
                        />

                        <small
                            v-if="errors.file"
                            class="other-attachment-classname__error"
                        >
                            {{ errors.file[0] }}
                        </small>

                    </div>

                </div>


                <!-- Footer -->
                <div class="other-attachment-classname__modal-footer">

                    <button
                        type="button"
                        class="btn btn-secondary"
                        @click="closeAttachmentModal"
                        :disabled="uploading"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        class="btn btn-primary"
                        @click="uploadAttachment"
                        :disabled="uploading"
                    >
                        {{
                            uploading
                                ? 'Uploading...'
                                : 'Upload'
                        }}
                    </button>

                </div>

            </div>

        </div>

    </div>
</template>


<script>
import { API_BASE_URL } from '@/config';
import axios from 'axios'

export default {

    props: {
        nameId: {
            type: [Number, String],
            required: true
        }
    },

    data() {
        return {

            showAttachmentModal: true,

            uploading: false,

            form: {
                date: '',
                date_end: '',
                subject: '',
                file: null
            },

            errors: {}

        }
    },

    methods: {

        openAttachmentModal() {

            this.showAttachmentModal = true

            this.errors = {}

        },


        closeAttachmentModal() {

            if (this.uploading) {
                this.$emit('close')
                return
            }

            this.resetForm()
            this.$emit('close')

        },


        handleFileChange(event) {

            this.form.file =
                event.target.files[0] || null

        },


        async uploadAttachment() {

            this.errors = {}

            this.uploading = true

            try {

                const formData = new FormData()

                formData.append(
                    'name_id',
                    this.nameId
                )

                formData.append(
                    'date',
                    this.form.date
                )
                formData.append(
                    'date_end',
                    this.form.date_end
                )

                formData.append(
                    'subject',
                    this.form.subject
                )

                formData.append(
                    'file',
                    this.form.file
                )

                const response = await axios.post(
                    `${API_BASE_URL}/other-attachments`,
                    formData
                )

                console.log(
                    'Attachment uploaded:',
                    response.data
                )

                this.closeAttachmentModal()

                // Optional:
                // this.$emit('uploaded', response.data.data)

            } catch (error) {

                console.error(
                    'Upload failed:',
                    error
                )

                if (
                    error.response?.status === 422
                ) {

                    this.errors =
                        error.response.data.errors

                }

            } finally {

                this.uploading = false

            }
        },


        resetForm() {

            this.form = {
                date: '',
                subject: '',
                file: null
            }

            if (this.$refs.fileInput) {
                this.$refs.fileInput.value = ''
            }

        }

    }

}
</script>


<style scoped>

.other-attachment-classname__modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);

    display: flex;
    align-items: center;
    justify-content: center;

    z-index: 9999;
}

.other-attachment-classname__modal {
    width: 500px;
    max-width: calc(100% - 30px);

    background: white;
    border-radius: 8px;

    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

.other-attachment-classname__modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;

    padding: 16px 20px;

    border-bottom: 1px solid #e5e7eb;
}

.other-attachment-classname__modal-header h5 {
    margin: 0;
}

.other-attachment-classname__close {
    border: none;
    background: transparent;

    font-size: 24px;
    cursor: pointer;

    color: #6b7280;
}

.other-attachment-classname__modal-body {
    padding: 20px;
}

.other-attachment-classname__field {
    margin-bottom: 16px;
}

.other-attachment-classname__field label {
    display: block;

    margin-bottom: 6px;

    font-weight: 600;
}

.other-attachment-classname__input {
    width: 100%;
    box-sizing: border-box;

    padding: 9px 12px;

    border: 1px solid #d1d5db;
    border-radius: 6px;
}

.other-attachment-classname__error {
    display: block;

    margin-top: 5px;

    color: #dc2626;
}

.other-attachment-classname__modal-footer {
    display: flex;
    justify-content: flex-end;
    gap: 10px;

    padding: 16px 20px;

    border-top: 1px solid #e5e7eb;
}

</style>
