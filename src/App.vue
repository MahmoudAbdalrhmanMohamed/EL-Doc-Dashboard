<template>
  <RouterView />
</template>

<script setup>
import { nextTick, onBeforeMount, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useConfigStore } from "@/stores/config";
import { useThemeStore } from "@/stores/theme";
import { useBodyStore } from "@/stores/body";
import { themeConfigValue } from "@/layouts/default-layout/config/helper";
import { initializeComponents } from "@/core/plugins/keenthemes";
import { useI18n } from "vue-i18n";

const configStore = useConfigStore();
const themeStore = useThemeStore();
const bodyStore = useBodyStore();
const { t } = useI18n();
const router = useRouter();

onBeforeMount(() => {
  configStore.overrideLayoutConfig();
  themeStore.setThemeMode(themeConfigValue.value);
});

onMounted(() => {
  nextTick(() => {
    initializeComponents();
    bodyStore.removeBodyClassName("page-loading");
  });
});

// Set translated page title after each navigation
router.afterEach((to) => {
  if (to.meta.pageTitle) {
    document.title = `${t(to.meta.pageTitle)} | ${import.meta.env.VITE_APP_NAME}`;
  } else {
    document.title = import.meta.env.VITE_APP_NAME;
  }
});
</script>

<style lang="scss">
@import "bootstrap-icons/font/bootstrap-icons.css";
@import "apexcharts/dist/apexcharts.css";
@import "quill/dist/quill.snow.css";
@import "animate.css";
@import "sweetalert2/dist/sweetalert2.css";
@import "nouislider/dist/nouislider.css";
@import "@fortawesome/fontawesome-free/css/all.min.css";
@import "socicon/css/socicon.css";
@import "line-awesome/dist/line-awesome/css/line-awesome.css";
@import "dropzone/dist/dropzone.css";
@import "@vueform/multiselect/themes/default.css";
@import "prism-themes/themes/prism-shades-of-purple.css";
@import "element-plus/dist/index.css";

// Main demo style scss
@import "assets/keenicons/duotone/style.css";
@import "assets/keenicons/outline/style.css";
@import "assets/keenicons/solid/style.css";
@import "assets/sass/element-ui.dark";
@import "assets/sass/plugins";
@import "assets/sass/style";

#app {
  display: contents;
}

@media (min-width: 1400px) {
  .sidebar-enabled .wrapper {
    padding-right: 0px !important;
  }
}

.el-upload-list__item + .el-upload--picture-card {
  display: none !important;
}
.el-upload-list__item + .el-upload--demo {
  display: none !important;
}
</style>
