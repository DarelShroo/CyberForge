import { reactive } from 'vue';

export interface ConfirmRequest {
  title: string;
  /** Párrafos y listas en texto plano: se renderizan como HTML seguro en el diálogo. */
  body: string[];
  bullets?: string[];
  note?: string;
  confirmLabel?: string;
  danger?: boolean;
}

export const confirmState = reactive<{ open: boolean; request: ConfirmRequest | null; resolve: ((ok: boolean) => void) | null }>({
  open: false,
  request: null,
  resolve: null,
});

/** Diálogo de confirmación modal (accesible, con foco gestionado). Resuelve true/false. */
export function confirmDialog(request: ConfirmRequest): Promise<boolean> {
  confirmState.resolve?.(false);
  return new Promise((resolve) => {
    confirmState.request = request;
    confirmState.resolve = resolve;
    confirmState.open = true;
  });
}

export function settleConfirm(ok: boolean) {
  confirmState.resolve?.(ok);
  confirmState.resolve = null;
  confirmState.open = false;
}
