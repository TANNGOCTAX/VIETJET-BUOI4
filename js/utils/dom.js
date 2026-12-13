/**
 * Safe DOM creation helpers using createElement and textContent to prevent XSS.
 */

export function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);

  if (props) {
    for (const [key, value] of Object.entries(props)) {
      if (value === null || value === undefined || value === false) continue;

      if (key === 'className') {
        node.className = value;
      } else if (key === 'dataset' && typeof value === 'object') {
        for (const [dKey, dVal] of Object.entries(value)) {
          if (dVal !== undefined && dVal !== null) {
            node.dataset[dKey] = String(dVal);
          }
        }
      } else if (key === 'style' && typeof value === 'object') {
        Object.assign(node.style, value);
      } else if (key.startsWith('on') && typeof value === 'function') {
        node.addEventListener(key.slice(2).toLowerCase(), value);
      } else if (key in node && key !== 'list' && key !== 'type' && key !== 'role') {
        try {
          node[key] = value;
        } catch {
          node.setAttribute(key, String(value));
        }
      } else if (value === true) {
        node.setAttribute(key, '');
      } else {
        node.setAttribute(key, String(value));
      }
    }
  }

  const list = Array.isArray(children) ? children : [children];
  for (const child of list) {
    if (child === null || child === undefined || child === false) continue;
    if (typeof child === 'string' || typeof child === 'number') {
      node.appendChild(document.createTextNode(String(child)));
    } else if (child instanceof Node) {
      node.appendChild(child);
    }
  }

  return node;
}

export function clearElement(container) {
  while (container.firstChild) {
    container.removeChild(container.firstChild);
  }
}

/**
 * Create an image with automatic local SVG fallback if the source fails to load.
 */
export function createSafeImage({
  src,
  alt,
  className = '',
  lazy = true,
  fallbackSrc = './assets/images/fallback-tour.svg',
}) {
  const img = el('img', {
    src: src || fallbackSrc,
    alt: alt || 'Hình ảnh minh họa',
    className,
    loading: lazy ? 'lazy' : 'eager',
  });

  img.addEventListener('error', () => {
    if (img.dataset.fallbackApplied === '1') return;
    img.dataset.fallbackApplied = '1';
    img.src = fallbackSrc;
  });

  return img;
}
