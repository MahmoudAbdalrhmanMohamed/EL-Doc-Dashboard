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
        <div class="w-full mb-5">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t(`name`)
          }}</label>
          <el-form-item :prop="`name`">
            <el-input
              class="bg-[var(--bs-gray-100)] border-[var(--bs-gray-100)] rounded-lg"
              v-model="formData.name"
              autocomplete="off"
            />
          </el-form-item>
        </div>

        <!-- Price Field -->
        <div class="w-full mb-5">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t(`price`)
          }}</label>
          <el-form-item :prop="`price`">
            <el-input
              type="number"
              class="bg-[var(--bs-gray-100)] border-[var(--bs-gray-100)] rounded-lg"
              v-model="formData.price"
              autocomplete="off"
            />
          </el-form-item>
        </div>

        <!-- Color Field -->
        <div class="w-full mb-5">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t(`color`)
          }}</label>
          <el-form-item :prop="`color`">
            <el-input
              class="bg-[var(--bs-gray-100)] border-[var(--bs-gray-100)] rounded-lg"
              v-model="formData.color"
              autocomplete="off"
            />
          </el-form-item>
        </div>

        <!-- Material Field -->
        <div class="w-full mb-5">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t(`material`)
          }}</label>
          <el-form-item :prop="`material`">
            <el-input
              class="bg-[var(--bs-gray-100)] border-[var(--bs-gray-100)] rounded-lg"
              v-model="formData.material"
              autocomplete="off"
            />
          </el-form-item>
        </div>

        <!-- Categories Select -->
        <div class="fv-row mb-10">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("categories")
          }}</label>
          <el-form-item prop="category_ids">
            <el-select
              v-model="formData.category_ids"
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
                :label="category.name[locale]"
                :value="category.id"
              >
                <div class="flex items-center gap-4">
                  <img
                    :src="category.image"
                    class="w-12 h-12"
                    :alt="category.name[locale]"
                  />
                  <p>{{ category.name[locale] }}</p>
                </div>
              </el-option>
            </el-select>
          </el-form-item>
        </div>

        <!-- Sizes (Dynamic Fields) -->
        <div class="fv-row mb-10">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("sizes")
          }}</label>
          <el-form-item prop="sizes">
            <div
              v-for="(size, index) in formData.sizes"
              :key="index"
              class="flex gap-4 mb-4 items-end"
            >
              <div class="flex-1">
                <label class="form-label fs-6 fw-bold text-gray-900">{{
                  $t("size_name")
                }}</label>
                <el-input v-model="size.sizeName" />
              </div>
              <div class="flex-1">
                <label class="form-label fs-6 fw-bold text-gray-900">{{
                  $t("size_price")
                }}</label>
                <el-input type="number" v-model="size.sizePrice" />
              </div>
              <el-button
                type="danger"
                @click="removeSize(index)"
                :disabled="formData.sizes.length <= 1"
              >
                {{ $t("remove") }}
              </el-button>
            </div>
            <el-button type="primary" @click="addSize">
              {{ $t("add_size") }}
            </el-button>
          </el-form-item>
        </div>

        <!-- Main Image Uploader -->
        <div class="fv-row mb-10">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("main_image")
          }}</label>
          <el-form-item prop="main_image">
            <el-upload
              v-model:file-list="formData.main_image"
              class="upload-demo"
              :limit="1"
              :auto-upload="false"
              list-type="picture-card"
              :on-preview="handlePreview"
              :on-change="handleMainImageChange"
              :on-remove="handleRemove"
            >
              <el-button type="primary">{{ $t("upload") }}</el-button>
            </el-upload>
          </el-form-item>
        </div>

        <!-- Additional Images Uploader -->
        <div class="fv-row mb-10">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("additional_images")
          }}</label>
          <el-form-item prop="images">
            <el-upload
              v-model:file-list="formData.images"
              class="upload-demo"
              multiple
              :auto-upload="false"
              list-type="picture-card"
              :on-preview="handlePreview"
              :on-change="handleImageChange"
              :on-remove="handleRemove"
            >
              <el-button type="primary">{{ $t("upload") }}</el-button>
            </el-upload>
          </el-form-item>
        </div>

        <!-- Description -->
        <div class="fv-row mb-10">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("description")
          }}</label>
          <el-form-item prop="description">
            <el-input
              type="textarea"
              rows="5"
              v-model="formData.description"
            ></el-input>
          </el-form-item>
        </div>
      </div>

      <button
        class="btn btn-lg btn-primary text-center flex justify-center items-center w-full"
        :data-kt-indicator="loading ? 'on' : null"
        type="submit"
      >
        <span v-if="!loading">{{ $t("update") }}</span>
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
import { useRouter, useRoute } from "vue-router";
import { useI18n } from "vue-i18n";

const { locale } = useI18n();
const formRef = ref(null);
const dialogImageUrl = ref(null);
const dialogVisible = ref(null);
const loading = ref(false);

const router = useRouter();
const route = useRoute();

// Form Data
const formData = ref({
  name: "",
  price: 0,
  color: "",
  material: "",
  category_ids: [],
  sizes: [{ sizeName: "", sizePrice: 0 }],
  main_image: [],
  images: [],
  description: "",
});

// Categories Data
const categories = ref([]);
const categoriesPage = ref(1);
const categoriesTotalPages = ref(1);
const categoriesSearchQuery = ref("");

// Rules
const rules = ref({
  name: [{ required: true, message: "Name is required", trigger: "change" }],
  price: [
    { required: true, message: "Price is required", trigger: "change" },
    { type: "number", message: "Price must be a number", trigger: "change" },
  ],
  color: [{ required: true, message: "Color is required", trigger: "change" }],
  material: [
    { required: true, message: "Material is required", trigger: "change" },
  ],
  category_ids: [
    { required: true, message: "Categories are required", trigger: "change" },
  ],
  sizes: [
    {
      validator: (rule, value, callback) => {
        if (!value || value.length === 0) {
          callback(new Error("At least one size is required"));
        } else {
          const invalidSizes = value.filter(
            (size) => !size.sizeName || !size.sizePrice,
          );
          if (invalidSizes.length > 0) {
            callback(new Error("All sizes must have name and price"));
          } else {
            callback();
          }
        }
      },
      trigger: "change",
    },
  ],
  description: [
    { required: true, message: "Description is required", trigger: "change" },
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

// Size Management
const addSize = () => {
  formData.value.sizes.push({ sizeName: "", sizePrice: 0 });
};

const removeSize = (index) => {
  if (formData.value.sizes.length > 1) {
    formData.value.sizes.splice(index, 1);
  }
};

// Image Handlers
const handleMainImageChange = (file) => {
  formData.value.main_image = [file];
  return true;
};

const handleImageChange = (file, fileList) => {
  formData.value.images = fileList;
  return true;
};

const handleRemove = (file) => {
  console.log("File removed:", file.name);
};

const handlePreview = (uploadFile) => {
  dialogImageUrl.value = uploadFile.url;
  dialogVisible.value = true;
};

// Form Submission
const onSubmit = () => {
  formRef.value.validate(async (valid) => {
    if (!valid) return;

    loading.value = true;

    try {
      const payload = new FormData();
      payload.append("name", formData.value.name);
      payload.append("price", formData.value.price);
      payload.append("color", formData.value.color);
      payload.append("material", formData.value.material);
      payload.append("description", formData.value.description);
      payload.append("_method", "PUT");

      // Append categories
      formData.value.category_ids.forEach((id) => {
        payload.append("category_ids[]", id);
      });

      // Append sizes
      formData.value.sizes.forEach((size, index) => {
        payload.append(`sizes[${index}][name]`, size.sizeName);
        payload.append(`sizes[${index}][price]`, size.sizePrice);
      });

      // Append main image if changed
      if (
        formData.value.main_image.length > 0 &&
        formData.value.main_image[0].raw
      ) {
        payload.append("main_image", formData.value.main_image[0].raw);
      }

      // Append additional images if changed
      formData.value.images.forEach((image) => {
        if (image.raw) {
          payload.append("images[]", image.raw);
        }
      });

      const response = await fetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/products/${route.params.id}`,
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
          text: "Product updated successfully!",
          icon: "success",
          confirmButtonText: "OK",
        });
        router.push({ name: "apps-products-all" });
      } else {
        const errorMessage = data.errors
          ? Object.values(data.errors).join("\n")
          : "Failed to update product.";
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

// Fetch product data
const fetchProductData = async () => {
  loading.value = true;
  try {
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/products/${route.params.id}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );
    const data = await response.json();

    if (response.ok) {
      const productData = data.data;

      // Set basic fields
      formData.value = {
        name: productData.name,
        price: productData.price,
        color: productData.color,
        material: productData.material,
        category_ids: productData.categories?.map((c) => c.id) || [],
        sizes:
          productData.sizes?.length > 0
            ? productData.sizes.map((s) => ({
                sizeName: s.name,
                sizePrice: s.price,
              }))
            : [{ sizeName: "", sizePrice: 0 }],
        description: productData.description,
        main_image: productData.main_image
          ? [{ url: productData.main_image, name: "Main Image" }]
          : [],
        images:
          productData.images?.map((img) => ({
            url: img,
            name: "Product Image",
          })) || [],
      };

      loading.value = false;
    } else {
      throw new Error("Failed to fetch product data.");
    }
  } catch (error) {
    Swal.fire("Error", error.message, "error");
    loading.value = false;
  }
};

// Initialize
fetchCategories();
fetchProductData();
</script>
