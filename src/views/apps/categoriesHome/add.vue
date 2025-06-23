<template>
  <div v-if="!loading">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      @submit.prevent="onSubmit"
    >
      <div class="modal-body py-10">
        <!-- Name Field -->

        <!-- Price Field -->
        <div class="w-full mb-5">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t(`order`)
          }}</label>
          <el-form-item :prop="`order`">
            <el-input
              type="number"
              class="bg-[var(--bs-gray-100)] border-[var(--bs-gray-100)] rounded-lg"
              v-model="formData.order"
              autocomplete="off"
            />
          </el-form-item>
        </div>

        <!-- Categories Select -->
        <div class="fv-row mb-10">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("categories")
          }}</label>
          <el-form-item prop="categories_ids">
            <el-select
              v-model="formData.categories_ids"
              :placeholder="$t('select_categories')"
              size="large"
              class="w-full"
              multiple
              filterable
              remote
              :remote-method="fetchCategories"
              @popup-scroll="fetchMoreCategories"
            >
              <el-option
                v-for="category in categories"
                :key="category.id"
                :label="category.name"
                :value="category.id"
              >
                <div class="flex items-center gap-4">
                  <img
                    :src="category.image"
                    class="w-12 h-12"
                    :alt="category.name"
                  />
                  <p>{{ category.name }}</p>
                </div>
              </el-option>
            </el-select>
          </el-form-item>
        </div>
      </div>

      <button
        class="btn btn-lg btn-primary text-center flex justify-center items-center w-full"
        :data-kt-indicator="loading ? 'on' : null"
        type="submit"
      >
        <span v-if="!loading">{{ $t("add") }}</span>
        <span v-if="loading" class="indicator-progress">
          {{ $t("pleaseWait") }}
          <span
            class="spinner-border spinner-border-sm align-middle ms-2"
          ></span>
        </span>
      </button>
    </el-form>

    <el-dialog v-model="dialogVisible">
      <img w-full :src="dialogImageUrl" alt="Preview Image" />
    </el-dialog>
  </div>

  <div v-else class="w-screen h-screen grid place-items-center">
    <span class="loader"></span>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import Swal from "sweetalert2";
import { useFetch } from "@vueuse/core";
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";

const { locale } = useI18n();
const formRef = ref(null);
const dialogImageUrl = ref(null);
const dialogVisible = ref(null);
const loading = ref(false);

const router = useRouter();

// Form Data
const formData = ref({
  order: null,
  products_ids: [],
});

// Categories Data
const categories = ref([]);
const categoriesPage = ref(1);
const categoriesTotalPages = ref(1);
const categoriesSearchQuery = ref("");

// Rules
const rules = ref({
  order: [
    { required: true, message: "order is required", trigger: "change" },
    { type: "number", message: "order must be a number", trigger: "change" },
  ],

  products_ids: [
    { required: true, message: "categories are required", trigger: "change" },
  ],
});

// Fetch categories with search and pagination
const fetchCategories = async (search = "") => {
  categoriesSearchQuery.value = search;
  categoriesPage.value = 1;

  try {
    const { data } = await useFetch(
      `${
        import.meta.env.VITE_APP_API_URL_NEW
      }/categories?search=${search}&page=${categoriesPage.value}`,
      {
        method: "GET",
        headers: {
          "X-Localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    ).json();

    categories.value = [...data.value.data.categories];
    categoriesTotalPages.value = data.value.data.meta.total_pages;
  } catch (error) {
    console.error("Error fetching categories:", error);
  }
};

// Fetch more categories
const fetchMoreCategories = async () => {
  if (categoriesPage.value < categoriesTotalPages.value) {
    categoriesPage.value += 1;
    try {
      const { data } = await useFetch(
        `${
          import.meta.env.VITE_APP_API_URL_NEW
        }/categories?search=${categoriesSearchQuery.value}&page=${categoriesPage.value}`,
        {
          method: "GET",
          headers: {
            "X-Localization": locale.value,
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        },
      ).json();

      categories.value.push(...data.value.data.categories);
    } catch (error) {
      console.error("Error fetching more categories:", error);
    }
  }
};

// Form Submission
const onSubmit = () => {
  formRef.value.validate(async (valid) => {
    if (!valid) return;

    loading.value = true;

    try {
      const payload = new FormData();

      payload.append("order", formData.value.order);

      // Append categories
      formData.value.categories_ids.forEach((id) => {
        payload.append("categories_ids[]", id);
      });

      const response = await fetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/categories`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
          body: payload,
        },
      );

      const data = await response.json();
      loading.value = false;

      if (response.ok && data?.status) {
        Swal.fire({
          text: "Product added successfully!",
          icon: "success",
          confirmButtonText: "OK",
        });
        resetForm();
        router.push({ name: "apps-categoriesHome-all" });
      } else {
        const errorMessage = data.errors
          ? Object.values(data.errors).join("\n")
          : "Failed to add product.";
        throw new Error(errorMessage);
      }
    } catch (error) {
      loading.value = false;
      Swal.fire({
        text: error.message || "Something went wrong!",
        icon: "error",
        confirmButtonText: "Retry",
      });
    }
  });
};

const resetForm = () => {
  formRef.value?.resetFields();
  formData.value = {
    order: null,
    products_ids: [],
  };
};

// Initialize categories
fetchCategories();
</script>
