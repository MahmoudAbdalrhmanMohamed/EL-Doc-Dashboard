<template>
  <!--begin::Layout-->
  <div class="flex flex-col">
    <!--begin::Sidebar-->
    <div v-if="productData" class="flex-column flex-lg-row-auto w-full mb-10">
      <!--begin::Card-->
      <div class="card mb-5 mb-xl-8">
        <!--begin::Card body-->
        <div class="card-body pt-15">
          <!--begin::Summary-->
          <div class="d-flex flex-center flex-column mb-5">
            <!--begin::Avatar-->
            <div class="symbol symbol-100px symbol-circle mb-7">
              <img
                src="/media/avatars/blank.png"
                alt="Product Image"
                class="rounded-full w-[100px] h-[100px]"
              />
            </div>
            <!--end::Avatar-->

            <!--begin::Name-->
            <a
              href="#"
              class="fs-3 text-gray-800 text-hover-primary fw-bold mb-1"
            >
              {{ productData.name }}
            </a>
            <!--end::Name-->

            <!--begin::Price-->
            <div class="fs-2 text-primary fw-bold mb-3">
              {{ productData.price }} {{ $t("pound") }}
            </div>
            <!--end::Price-->
          </div>
          <!--end::Summary-->

          <!--begin::Details toggle-->
          <div class="d-flex flex-stack fs-4 py-3">
            <div
              class="fw-bold rotate collapsible"
              role="button"
              @click="toggleDetails"
            >
              {{ $t("productDetails") }}
              <span class="ms-2" :class="{ 'rotate-180': isDetailsOpen }">
                <KTIcon icon-name="down" icon-class="fs-3" />
              </span>
            </div>
          </div>
          <!--end::Details toggle-->

          <!--begin::Details content-->
          <div v-if="isDetailsOpen" id="kt_product_details">
            <div class="py-5 fs-6">
              <!--begin::Info Items-->
              <div class="d-flex flex-column gap-5">
                <div>
                  <div class="fw-bold">{{ $t("colors") }}</div>
                  <div class="text-gray-600">
                    {{ productData.color }}
                  </div>
                </div>

                <div v-if="productData?.material">
                  <div class="fw-bold">{{ $t("material") }}</div>
                  <div class="text-gray-600">
                    {{ productData.material }}
                  </div>
                </div>

                <div>
                  <div class="fw-bold">{{ $t("description") }}</div>
                  <div class="text-gray-600">
                    {{ productData.description }}
                  </div>
                </div>

                <div>
                  <div class="fw-bold">{{ $t("createdAt") }}</div>
                  <div class="text-gray-600">
                    {{ formatDate(productData.created_at) }}
                  </div>
                </div>
              </div>
              <!--end::Info Items-->
            </div>
          </div>
          <!--end::Details content-->
        </div>
        <!--end::Card body-->
      </div>
      <!--end::Card-->
    </div>
    <!--end::Sidebar-->

    <!-- Loading state -->
    <div v-else class="w-full h-screen grid place-items-center">
      <span class="loader"></span>
    </div>

    <!--begin::Main Content-->
    <div v-if="productData" class="flex-lg-row-fluid">
      <!--begin::Tabs-->
      <ul class="nav nav-tabs nav-line-tabs nav-line-tabs-2x mb-5 fs-6">
        <li class="nav-item">
          <a
            class="nav-link active"
            data-bs-toggle="tab"
            href="#kt_product_images_tab"
            >{{ $t("images") }}</a
          >
        </li>
      </ul>
      <!--end::Tabs-->

      <!--begin::Tab Content-->
      <div class="tab-content" id="myTabContent">
        <!--begin::Followers Tab-->
        <div
          class="tab-pane fade show active"
          id="kt_club_followers_tab"
          role="tabpanel"
        >
          <Followers :club-id="productData.id" />
        </div>
      </div>
      <!--end::Tab Content-->
    </div>
    <!--end::Main Content-->
  </div>
  <!--end::Layout-->
</template>

<script setup>
import Followers from "@/components/cards/Followers.vue";
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";
import KTIcon from "@/core/helpers/kt-icon/KTIcon.vue";

const { t, locale } = useI18n();
const route = useRoute();

// Reactive state
const isDetailsOpen = ref(true);
const productData = ref(null);
const loading = ref(false);

// Toggle details visibility
const toggleDetails = () => {
  isDetailsOpen.value = !isDetailsOpen.value;
};

// Format date
const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString(locale.value);
};

// Fetch product data
const fetchProductData = async () => {
  try {
    loading.value = true;

    // This would be your actual API endpoint
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/products/${route.params.id}`,
      {
        method: "GET",
        headers: {
          "X-localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          accept: "application/json",
        },
      },
    );

    if (!response.ok) {
      throw new Error(t("failedToLoadProductData"));
    }

    const data = await response.json();
    productData.value = data.data;
  } catch (error) {
    console.error("Error fetching product data:", error);
    // Show error message to user
  } finally {
    loading.value = false;
  }
};
fetchProductData();
</script>

<style scoped>
/* Product image styling */
.symbol img {
  object-fit: cover;
  border: 3px solid #f5f5f5;
}

/* Details section animation */
.collapsible {
  transition: all 0.3s ease;
}

.rotate-180 {
  transform: rotate(180deg);
}

/* Tab styling */
.nav-link {
  padding: 0.75rem 1.5rem;
  font-weight: 600;
  color: #5e6278;
  border-bottom: 3px solid transparent;
  transition: all 0.3s ease;
}

.nav-link:hover,
.nav-link.active {
  color: #009ef7;
  border-bottom-color: #009ef7;
}

/* Loading spinner */
.loader {
  width: 48px;
  height: 48px;
  border: 5px solid #f3f3f3;
  border-top: 5px solid #009ef7;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
</style>
