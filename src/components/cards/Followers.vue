<template>
  <div class="card">
    <div class="card-header border-0 pt-6">
      <!-- Search Bar -->
      <div class="d-flex align-items-center position-relative my-1">
        <KTIcon
          icon-name="magnifier"
          icon-class="fs-1 position-absolute ms-6"
        />
        <input
          type="text"
          v-model="search"
          @input="debouncedSearch"
          class="form-control form-control-solid w-250px ps-15"
          :placeholder="$t('search')"
        />
      </div>
      <!-- Toolbar -->
      <div class="card-toolbar">
        <div
          v-if="!selectedIds.length"
          class="d-flex justify-content-end"
          data-kt-customer-table-toolbar="base"
        >
          <button class="btn btn-primary" @click="showAddImageModal">
            <KTIcon icon-name="plus" icon-class="fs-2" />
            {{ $t("add") }}
          </button>
        </div>
        <div
          v-else
          class="d-flex justify-content-end align-items-center"
          data-kt-customer-table-toolbar="selected"
        >
          <div class="fw-bold me-5">
            <span class="me-2">{{ selectedIds.length }}</span>
            {{ $t("selected") }}
          </div>
          <button
            type="button"
            class="btn btn-danger"
            @click="deleteSelectedPublishers"
          >
            {{ $t("deleteSelected") }}
          </button>
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="card-body pt-0">
      <Datatable
        @on-items-select="onItemSelect"
        @on-sort="sort"
        :data="tableData"
        :header="tableHeader"
        :checkbox-enabled="false"
        ref="followersTable"
        :loading="load"
      >
        <!-- Avatar Column -->
        <template v-slot:image="{ row: follower }">
          <div class="symbol symbol-50px symbol-circle">
            <img
              :src="follower?.image || '/media/avatars/blank.png'"
              @error="follower.image = '/media/avatars/blank.png'"
              :alt="follower?.username"
            />
          </div>
        </template>
        <template v-slot:actions="{ row: follower }">
          <a
            href="#"
            class="btn btn-sm btn-light btn-active-light-primary"
            data-bs-toggle="dropdown"
            aria-expanded="false"
          >
            {{ $t("actions") }}
            <KTIcon icon-name="down" icon-class="fs-5 m-0" />
          </a>
          <div
            class="dropdown-menu menu-sub menu-sub-dropdown menu-column menu-rounded menu-gray-600 menu-state-bg-light-primary fw-semibold fs-7 w-125px py-4"
            aria-labelledby="dropdownMenuButton"
          >
            <div class="menu-item px-3">
              <a @click="deletePublisher(follower.id)" class="menu-link px-3">{{
                $t("delete")
              }}</a>
            </div>
          </div>
        </template>
      </Datatable>
    </div>

    <div
      v-if="showModal"
      class="modal fade show d-block"
      tabindex="-1"
      aria-modal="true"
      role="dialog"
    >
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h2 class="modal-title">{{ $t("addImage") }}</h2>
            <div
              class="btn btn-icon btn-sm btn-active-light-primary ms-2"
              @click="closeModal"
            >
              <KTIcon icon-name="cross" icon-class="fs-1" />
            </div>
          </div>

          <div class="modal-body">
            <div class="fv-row mb-7">
              <label class="required fs-6 fw-semibold mb-2">{{
                $t("image")
              }}</label>
              <div
                class="image-input image-input-outline"
                data-kt-image-input="true"
              >
                <div
                  class="image-input-wrapper w-125px h-125px"
                  :style="`background-image: url(${previewImage || '/media/avatars/blank.png'})`"
                ></div>
                <label
                  class="btn btn-icon btn-circle btn-active-color-primary w-25px h-25px bg-body shadow"
                  data-kt-image-input-action="change"
                  data-bs-toggle="tooltip"
                  title="Change image"
                >
                  <KTIcon icon-name="pencil" icon-class="fs-7" />
                  <input
                    type="file"
                    ref="fileInput"
                    @change="handleImageUpload"
                    accept="image/*"
                    hidden
                  />
                </label>
                <span
                  class="btn btn-icon btn-circle btn-active-color-primary w-25px h-25px bg-body shadow"
                  data-kt-image-input-action="cancel"
                  data-bs-toggle="tooltip"
                  title="Cancel image"
                  @click="cancelImageUpload"
                >
                  <KTIcon icon-name="cross" icon-class="fs-7" />
                </span>
              </div>
              <div class="form-text">
                {{ $t("allowedFileTypes") }}: png, jpg, jpeg.
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-light" @click="closeModal">
              {{ $t("cancel") }}
            </button>
            <button
              type="button"
              class="btn btn-primary"
              @click="uploadImage"
              :disabled="uploading"
            >
              <span
                v-if="uploading"
                class="spinner-border spinner-border-sm align-middle ms-2"
              ></span>
              {{ uploading ? $t("uploading") : $t("upload") }}
            </button>
          </div>
        </div>
      </div>
    </div>
    <div v-if="showModal" class="modal-backdrop fade show"></div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import Datatable from "@/components/kt-datatable/KTDataTable.vue";
import debounce from "lodash.debounce";
import Swal from "sweetalert2";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";

const load = ref(false);
const route = useRoute();
const { t, locale } = useI18n();

const search = ref("");
const tableData = ref([]);
const selectedIds = ref([]);
const filteredData = ref([]);
const dataVal = ref();
const initaialdataVal = ref();

// Table headers
const tableHeader = ref([
  {
    columnName: "image",
    columnLabel: "image",
    sortEnabled: false,
    columnWidth: 75,
  },
  {
    columnName: "actions",
    columnLabel: "actions",
    sortEnabled: false,
    columnWidth: 150,
  },
]);

const debouncedSearch = debounce(async () => {
  if (search.value.length > 2) {
    load.value = true;
    const lowerSearch = search.value.toLowerCase();
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/products/${route.params.id}/images?search=${lowerSearch}`,
      {
        method: "GET",
        headers: {
          "X-localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );
    const data = await response.json();
    tableData.value = [...data.data.images];
    dataVal.value = data.data.meta.total;
    load.value = false;
  } else {
    tableData.value = [...filteredData.value];
    dataVal.value = initaialdataVal.value;
  }
}, 100);

// Handle item selection
const onItemSelect = (selectedItems) => {
  selectedIds.value = selectedItems;
};

// Sort table data
const sort = ({ label, order }) => {
  const reverse = order === "desc";
  filteredData.value.sort((a, b) => {
    const valueA = a[label] || "";
    const valueB = b[label] || "";

    return reverse
      ? valueB.localeCompare(valueA)
      : valueA.localeCompare(valueB);
  });
};

const fetchFollowers = async (page = 1) => {
  try {
    load.value = true;

    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/products/${route.params.id}/images?page=${page}`,
      {
        method: "GET",
        headers: {
          "X-localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error response:", response.status, errorData);
      throw new Error(errorData.message || t("fetchFollowersFailed"));
    }

    const data = await response.json();
    tableData.value = [...data.data];
    filteredData.value = [...tableData.value];
    // dataVal.value = data.data.meta.total;
    // initaialdataVal.value = dataVal.value;

    load.value = false;
  } catch (error) {
    load.value = false;
    console.error("Error fetching data:", error);
    Swal.fire({
      title: t("error"),
      text: error.message || t("somethingWentWrong"),
      icon: "error",
      confirmButtonText: "OK",
      customClass: { confirmButton: "btn btn-primary" },
    });
  }
};

// Fetch initial data
fetchFollowers();

// Add these refs for the modal
const showModal = ref(false);
const previewImage = ref(null);
const fileInput = ref(null);
const uploading = ref(false);
const selectedFile = ref(null);

const showAddImageModal = () => {
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
  resetForm();
};

const resetForm = () => {
  previewImage.value = null;
  selectedFile.value = null;
  if (fileInput.value) {
    fileInput.value.value = "";
  }
};

const handleImageUpload = (event) => {
  const file = event.target.files[0];
  if (file) {
    // Check file type
    const validTypes = ["image/jpeg", "image/png", "image/jpg"];
    if (!validTypes.includes(file.type)) {
      Swal.fire({
        title: t("error"),
        text: t("invalidImageType"),
        icon: "error",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
      return;
    }

    // Check file size (e.g., 5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      Swal.fire({
        title: t("error"),
        text: t("imageTooLarge"),
        icon: "error",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
      return;
    }

    selectedFile.value = file;
    previewImage.value = URL.createObjectURL(file);
  }
};

const cancelImageUpload = () => {
  resetForm();
};

const uploadImage = async () => {
  if (!selectedFile.value) {
    Swal.fire({
      title: t("error"),
      text: t("pleaseSelectImage"),
      icon: "error",
      confirmButtonText: "OK",
      customClass: { confirmButton: "btn btn-primary" },
    });
    return;
  }

  uploading.value = true;

  try {
    const formData = new FormData();
    formData.append("product_id", route.params.id);
    formData.append("image", selectedFile.value);

    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/images`,
      {
        method: "POST",
        headers: {
          "X-localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: formData,
      },
    );

    if (!response.ok) {
      throw new Error(await response.text());
    }

    const data = await response.json();
    Swal.fire({
      title: t("success"),
      text: t("imageUploadedSuccessfully"),
      icon: "success",
      confirmButtonText: "OK",
      customClass: { confirmButton: "btn btn-primary" },
    });

    // Refresh the table
    fetchFollowers();
    closeModal();
  } catch (error) {
    console.error("Error uploading image:", error);
    Swal.fire({
      title: t("error"),
      text: error.message || t("imageUploadFailed"),
      icon: "error",
      confirmButtonText: "OK",
      customClass: { confirmButton: "btn btn-primary" },
    });
  } finally {
    uploading.value = false;
  }
};

// Delete a single publisher
const deletePublisher = async (id) => {
  const confirmResult = await Swal.fire({
    title: "Are you sure?",
    text: "You are about to delete this products image.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, delete it!",
    cancelButtonText: "No, cancel!",
    customClass: {
      confirmButton: "btn btn-danger",
      cancelButton: "btn btn-secondary",
    },
  });

  if (confirmResult.isConfirmed) {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/images/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to delete products image");
      }

      // Refresh the table after deletion
      fetchFollowers();

      Swal.fire({
        title: "Deleted!",
        text: "The products has been deleted successfully.",
        icon: "success",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
    } catch (error) {
      console.error("Error deleting products image:", error);
      Swal.fire({
        title: "Error!",
        text: error.message || "Failed to delete the products image",
        icon: "error",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-danger" },
      });
    }
  }
};

// Delete multiple publishers
const deleteSelectedPublishers = async () => {
  if (!selectedIds.value.length) return;

  const confirmResult = await Swal.fire({
    title: "Are you sure?",
    text: `You are about to delete ${selectedIds.value.length} products images.`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, delete them!",
    cancelButtonText: "No, cancel!",
    customClass: {
      confirmButton: "btn btn-danger",
      cancelButton: "btn btn-secondary",
    },
  });

  if (confirmResult.isConfirmed) {
    try {
      // Delete all selected publishers in parallel
      const deletePromises = selectedIds.value.map((id) =>
        fetch(`${import.meta.env.VITE_APP_API_URL_NEW}/images/${id}`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        }),
      );

      const responses = await Promise.all(deletePromises);

      // Check if any deletion failed
      const failedDeletions = responses.filter((response) => !response.ok);
      if (failedDeletions.length > 0) {
        const errorData = await failedDeletions[0].json();
        throw new Error(errorData.message || "Failed to delete some products.");
      }

      // Refresh the table after deletion
      fetchFollowers();

      // Clear the selected IDs
      selectedIds.value = [];

      Swal.fire({
        title: "Deleted!",
        text: "The selected products images have been deleted successfully.",
        icon: "success",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
    } catch (error) {
      console.error("Error deleting selected products images:", error);
      Swal.fire({
        title: "Error!",
        text: error.message || "Failed to delete some products images",
        icon: "error",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-danger" },
      });
    }
  }
};
</script>

<style scoped>
.badge-light-success {
  background-color: #e8fff3;
  color: #50cd89;
}

.badge-light-danger {
  background-color: #fff5f8;
  color: #f1416c;
}

.symbol-circle img {
  border-radius: 50%;
  object-fit: cover;
}
</style>
