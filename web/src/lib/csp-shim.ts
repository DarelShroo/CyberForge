/**
 * La CSP de CyberForge prohíbe estilos en línea (style-src 'self'). xterm.js
 * crea elementos <style> y atributos style: aquí se convierten en hojas
 * construibles (adoptedStyleSheets) y en asignaciones CSSOM, que la CSP admite.
 * Se instala solo al cargar la terminal; Vue y el resto de la app ya usan CSSOM.
 */
let installed = false;
const mirrored = new Map<Element, CSSStyleSheet>();

export function installCspShim(): void {
  if (installed) return;
  installed = true;
  const createElement = Document.prototype.createElement;
  Document.prototype.createElement = function patched(this: Document, tag: string, options?: ElementCreationOptions) {
    if (String(tag).toLowerCase() === 'style') {
      const el = createElement.call(this, 'cf-style');
      el.hidden = true;
      return el;
    }
    return createElement.call(this, tag, options);
  } as typeof Document.prototype.createElement;
  const setAttribute = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function patched(this: Element, name: string, value: string) {
    if (String(name).toLowerCase() === 'style' && 'style' in this) {
      (this as HTMLElement).style.cssText = String(value);
      return;
    }
    setAttribute.call(this, name, value);
  };
}

function sync(el: Element): void {
  let sheet = mirrored.get(el);
  if (!el.isConnected) {
    if (sheet) {
      document.adoptedStyleSheets = document.adoptedStyleSheets.filter((s) => s !== sheet);
      mirrored.delete(el);
    }
    return;
  }
  if (!sheet) {
    sheet = new CSSStyleSheet();
    mirrored.set(el, sheet);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  }
  sheet.replaceSync(el.textContent || '');
}

/** Refleja en hojas construidas los <cf-style> que aparezcan bajo `root`. */
export function watchStyles(root: HTMLElement): () => void {
  const visit = (node: Node) => {
    if (!(node instanceof Element)) return;
    if (node.localName === 'cf-style') sync(node);
    node.querySelectorAll('cf-style').forEach(sync);
  };
  const observer = new MutationObserver((records) => {
    for (const r of records) {
      const target = r.target instanceof Element ? r.target : r.target.parentElement;
      if (target?.localName === 'cf-style') sync(target);
      r.addedNodes.forEach(visit);
      r.removedNodes.forEach(visit);
    }
  });
  observer.observe(root, { childList: true, subtree: true, characterData: true });
  return () => {
    observer.disconnect();
    root.querySelectorAll('cf-style').forEach((el) => { el.remove(); sync(el); });
  };
}
