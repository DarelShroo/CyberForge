import { ref } from 'vue';
/** Estado de la búsqueda global (paleta Ctrl+K), compartido por la barra superior y las páginas. */
export const searchOpen = ref(false);
export const openSearch = () => { searchOpen.value = true; };
