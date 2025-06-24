<template>
  <div v-if="!loading">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      @submit.prevent="onSubmit"
    >
      <div class="modal-body py-10">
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

        <div class="w-full mb-5">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t(`offer_period`)
          }}</label>
          <el-form-item prop="date_range">
            <el-date-picker
              v-model="formData.date_range"
              type="daterange"
              range-separator="To"
              start-placeholder="Start date"
              end-placeholder="End date"
              class="w-full"
            />
          </el-form-item>
        </div>

        <div class="fv-row mb-10">
          <label class="form-label fs-6 fw-bold text-gray-900">{{
            $t("image_file")
          }}</label>
          <el-form-item prop="image_file">
            <el-upload
              v-model:file-list="formData.image_file"
              class="upload-demo"
              :limit="1"
              :auto-upload="false"
              list-type="picture-card"
              :on-preview="handlePreview"
            >
              <el-button type="primary">{{ $t("upload") }}</el-button>
            </el-upload>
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
import { ref } from "vue";
import Swal from "sweetalert2";
import { useRouter, useRoute } from "vue-router";
import { format } from "date-fns";

const formRef = ref(null);
const dialogImageUrl = ref(null);
const dialogVisible = ref(null);
const loading = ref(false);

const router = useRouter();
const route = useRoute();

const formData = ref({
  name: "",
  date_range: [],
  image_file: [],
});

const rules = ref({
  name: [{ required: true, message: "Name is required", trigger: "change" }],
  date_range: [
    {
      required: true,
      message: "Offer period is required",
      trigger: "change",
      validator: (rule, value, callback) => {
        if (!value || value.length !== 2) {
          callback(new Error("Please select offer period"));
        } else {
          callback();
        }
      },
    },
  ],
  image_file: [
    { required: true, message: "Image is required", trigger: "change" },
  ],
});

const resetForm = () => {
  formRef.value?.resetFields();
  formData.value = {
    name: "",
    date_range: [],
    image_file: [],
  };
};

const onSubmit = () => {
  formRef.value.validate(async (valid) => {
    if (!valid) return;

    loading.value = true;

    try {
      const test = format(formData.value.date_range[0], "yyyy-MM-dd");
      const test2 = format(formData.value.date_range[1], "yyyy-MM-dd");
      const payload = new FormData();
      payload.append("name", formData.value.name);
      payload.append("start_date", test);
      payload.append("end_date", test2);

      // Only append image if a new one was selected
      if (
        formData.value.image_file.length > 0 &&
        formData.value.image_file[0].raw
      ) {
        payload.append("image_file", formData.value.image_file[0].raw);
      }

      const response = await fetch(
        `${import.meta.env.VITE_APP_API_URL_NEW}/offers/${route.params.id}?_method=PUT`,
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
          text: "Offer updated successfully!",
          icon: "success",
          confirmButtonText: "OK",
        });
        resetForm();
        router.push({ name: "apps-offers-all" });
      } else {
        const errors = data.errors || [
          data.message || "Failed to update offer.",
        ];
        errors.forEach((err) => {
          throw new Error(err);
        });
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

const handlePreview = (uploadFile) => {
  dialogImageUrl.value = uploadFile.url;
  dialogVisible.value = true;
};

const fetchOfferData = async () => {
  loading.value = true;
  try {
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/offers/${route.params.id}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );
    const data = await response.json();

    if (response.ok) {
      const offerData = data.data;
      formData.value.name = offerData.name;

      // Set date range if available
      if (offerData.start_date && offerData.end_date) {
        formData.value.date_range = [
          new Date(offerData.start_date),
          new Date(offerData.end_date),
        ];
      }

      // Set existing image if available
      if (offerData.image) {
        formData.value.image_file = [
          {
            url: offerData.image,
            name: "Current image",
          },
        ];
      }

      loading.value = false;
    } else {
      throw new Error("Failed to fetch offer data.");
    }
  } catch (error) {
    Swal.fire("Error", error.message, "error");
    loading.value = false;
  }
};

// Fetch offer data when component mounts
fetchOfferData();
</script>
