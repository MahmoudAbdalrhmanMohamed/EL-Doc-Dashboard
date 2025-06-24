<template>
  <div class="card">
    <div class="card-header border-0 pt-6">
      <!-- Search Bar -->
      <div
        :class="locale === 'ar' ? 'flex-row-reverse' : ''"
        class="d-flex align-items-center position-relative my-1"
      >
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

      <!-- Toolbar for Bulk Delete -->
      <div class="card-toolbar">
        <div
          v-if="!selectedIds.length"
          class="d-flex justify-content-end"
          data-kt-customer-table-toolbar="base"
        >
          <!-- Add any additional buttons here if needed -->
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
            @click="deleteSelectedContacts"
          >
            {{ $t("deleteSelected") }}
          </button>
        </div>
        <!-- <div
          v-if="selectedIds.length"
          class="d-flex justify-content-end ms-4 align-items-center"
          data-kt-customer-table-toolbar="selected"
        >
          <button
            type="button"
            class="btn btn-primary"
            @click="exportToExcel"
            :disabled="!selectedIds.length"
          >
            <KTIcon icon-name="exit-up" icon-class="fs-2" />
            {{ $t("exportToExcel") }}
          </button>
        </div> -->
      </div>
    </div>

    <!-- Table -->
    <div class="card-body pt-0">
      <Datatable
        v-if="per_page"
        @on-sort="sort"
        @on-items-select="onItemSelect"
        :data="tableData"
        :header="tableHeader"
        :enable-items-per-page-dropdown="false"
        :checkbox-enabled="true"
        checkbox-label="id"
        ref="pdfTable"
        :loading="load"
        :totalPages="Number(dataVal)"
        @page-change="fetching"
        :itemsPerPage="per_page"
      >
        <!-- Full Name Column -->
        <template v-slot:username="{ row: contact }">{{
          contact.username
        }}</template>
        <!-- Phone Column -->
        <template v-slot:phone="{ row: contact }">
          {{ contact.phone }}
        </template>
        <template v-slot:email="{ row: contact }">{{ contact.email }}</template>

        <!-- Interests Column -->

        <!-- Actions Column -->
        <template v-slot:actions="{ row: contact }">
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
              <router-link
                class="menu-link px-3 w-full"
                :to="`/forms/contacts/${contact.id}`"
              >
                {{ $t("show") }}
              </router-link>
            </div>
            <!-- Delete Action -->
            <div class="menu-item px-3">
              <a @click="deleteContact(contact.id)" class="menu-link px-3">{{
                $t("delete")
              }}</a>
            </div>
            <div class="menu-item px-3">
              <a @click="showContactDetails(contact)" class="menu-link px-3">{{
                $t("quickShow")
              }}</a>
            </div>
          </div>
        </template>
      </Datatable>
      <div v-else class="w-full h-screen grid place-items-center">
        <span class="loader"></span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { useFetch } from "@vueuse/core";
import debounce from "lodash.debounce";
import Swal from "sweetalert2";
import Datatable from "@/components/kt-datatable/KTDataTableV4.vue";
import { useRouter } from "vue-router";

const dataVal = ref();
const router = useRouter();
const load = ref(false);
const selectedIds = ref([]);
const selectedIdsV2 = ref([]);
const search = ref("");
const tableData = ref([]);
const initContacts = ref([]);
const { locale } = useI18n();
const per_page = ref();

// Fetch contacts
const fetching = async (page = 1) => {
  try {
    load.value = true;

    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/contacts?page=${page}`,
      {
        method: "GET",
        headers: {
          "X-localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );

    if (!response.ok) {
      const errorData = await response.json(); // Parse error response body
      console.error("Error response:", response.status, errorData);
      if (response.status === 401) {
        localStorage.removeItem("authToken");
        router.replace("/");
      }
    }

    const data = await response.json();
    tableData.value = [...data.data.contacts];
    initContacts.value = [...tableData.value];
    dataVal.value = data.data.meta.total;
    per_page.value = data.data.meta.per_page;

    load.value = false;
  } catch (error) {
    load.value = false;
    console.error("Error fetching data:", error);
  }
};

// Fetch initial data
fetching();

// Watch locale and refetch data on change
watch(
  () => locale.value,
  () => fetching(),
);

// Table header configuration
const tableHeader = ref([
  {
    columnName: "username",
    columnLabel: "username",
    sortEnabled: true,
    columnWidth: 175,
  },
  {
    columnName: "phone",
    columnLabel: "phone",
    sortEnabled: true,
    columnWidth: 175,
  },
  {
    columnName: "email",
    columnLabel: "email",
    sortEnabled: true,
    columnWidth: 175,
  },

  {
    columnName: "actions",
    columnLabel: "actions",
    sortEnabled: false,
    columnWidth: 135,
  },
]);

// Show contact details
const showContactDetails = (contact) => {
  // Swal.fire({
  //   title: "Contact Details",
  //   html: `
  //      <div class="w-full h-[100px] grid place-items-center">
  //       <span class="loader"></span>
  //     </div>
  //   `,
  //   confirmButtonText: "Close",
  //   customClass: { confirmButton: "btn btn-primary" },
  // });

  Swal.fire({
    title: "Contact Details",
    html: `
      <div class="text-start">
        <p><strong>Name:</strong> ${contact.username}</p>
        <p><strong>Email:</strong> ${contact.email}</p>
        <p><strong>Phone:</strong> ${contact.phone}</p>
        <p><strong>Message:</strong> ${contact.message}</p>
      </div>
    `,
    confirmButtonText: "Close",
    customClass: { confirmButton: "btn btn-primary" },
  });
};

// Delete a single contact
const deleteContact = async (id) => {
  const confirmResult = await Swal.fire({
    title: "Are you sure?",
    text: "You are about to delete this contact.",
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
      await useFetch(`${import.meta.env.VITE_APP_API_URL_NEW}/contacts/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      });

      tableData.value = tableData.value.filter((contact) => contact.id !== id);
      initContacts.value = initContacts.value.filter(
        (contact) => contact.id !== id,
      );

      Swal.fire({
        title: "Deleted!",
        text: "The contact has been deleted.",
        icon: "success",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
    } catch (error) {
      console.error("Error deleting contact:", error);
      Swal.fire({
        title: "Error!",
        text: "Failed to delete the contact. Please try again.",
        icon: "error",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-danger" },
      });
    }
  }
};

// Delete multiple contacts
const deleteSelectedContacts = async () => {
  if (!selectedIds.value.length) return;

  const confirmResult = await Swal.fire({
    title: "Are you sure?",
    text: `You are about to delete ${selectedIds.value.length} contacts.`,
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
      await Promise.all(
        selectedIds.value.map((id) =>
          useFetch(
            `${import.meta.env.VITE_APP_API_URL_NEW}/contacts/${id.id}`,
            {
              method: "DELETE",
              headers: {
                Authorization: `Bearer ${localStorage.getItem("authToken")}`,
              },
            },
          ),
        ),
      );

      tableData.value = tableData.value.filter(
        (contact) => !selectedIds.value.includes(contact.id),
      );
      initContacts.value = initContacts.value.filter(
        (contact) => !selectedIds.value.includes(contact.id),
      );

      Swal.fire({
        title: "Deleted!",
        text: "The selected contacts have been deleted.",
        icon: "success",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-primary" },
      });
      selectedIds.value = [];
    } catch (error) {
      console.error("Error deleting selected contacts:", error);
      Swal.fire({
        title: "Error!",
        text: "Failed to delete some contacts. Please try again.",
        icon: "error",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn btn-danger" },
      });
    }
  }
};

// Debounced search
const debouncedSearch = debounce(() => {
  if (search.value) {
    const lowerSearch = search.value.toLowerCase();
    tableData.value = initContacts.value.filter((item) =>
      Object.values(item).some(
        (field) =>
          typeof field === "string" &&
          field.toLowerCase().includes(lowerSearch),
      ),
    );
  } else {
    tableData.value = [...initContacts.value];
  }
}, 300);

// Handle item selection
const onItemSelect = (selectedItems) => {
  selectedIds.value = selectedItems;
  console.log(selectedItems);
};

// Sort table data
const sort = ({ label, order }) => {
  const reverse = order === "desc";
  tableData.value.sort((a, b) => {
    const valueA = a[label] || "";
    const valueB = b[label] || "";

    return reverse
      ? valueB.localeCompare(valueA)
      : valueA.localeCompare(valueB);
  });
};

// Initialize dropdowns
onMounted(() => {
  const dropdownElements = document.querySelectorAll(
    '[data-bs-toggle="dropdown"]',
  );
  dropdownElements.forEach((element) => {
    new Dropdown(element);
  });
});

import * as XLSX from "xlsx";

const exportToExcel = () => {
  if (!selectedIds.value.length) return;

  const excelData = selectedIds.value.map((product) => ({
    user: product.user.username,
    reporter: product.reporter.username,
    type: product.type,
    status: product.status,
    created_at: product.created_at,
  }));

  // Create worksheet
  const worksheet = XLSX.utils.json_to_sheet(excelData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "reports");

  // Generate Excel file
  const date = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(workbook, `Reports_${date}.xlsx`);
};
</script>
