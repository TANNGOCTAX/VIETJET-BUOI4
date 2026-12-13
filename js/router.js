/**
 * Lightweight Hash Router supporting path params (:id), query params, and view cleanup.
 */

export class HashRouter {
  constructor(routes, notFoundHandler) {
    this.routes = routes;
    this.notFoundHandler = notFoundHandler;
    this.currentCleanup = null;
    this.listeners = new Set();
    this._onHashChange = this._onHashChange.bind(this);
  }

  start() {
    window.addEventListener('hashchange', this._onHashChange);
    if (!window.location.hash) {
      window.location.replace('#/');
    }
    this.resolve();
  }

  stop() {
    window.removeEventListener('hashchange', this._onHashChange);
    this._runCleanup();
  }

  onNavigate(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  navigate(path) {
    const target = path.startsWith('#') ? path : `#${path}`;
    if (window.location.hash === target) {
      this.resolve();
    } else {
      window.location.hash = target;
    }
  }

  getCurrentRouteInfo() {
    const rawHash = window.location.hash || '#/';
    const stripped = rawHash.replace(/^#/, '') || '/';
    const [pathPart, queryPart = ''] = stripped.split('?');
    const normalizedPath = pathPart === '' ? '/' : pathPart.replace(/\/+$/, '') || '/';
    const query = {};
    const searchParams = new URLSearchParams(queryPart);
    for (const [k, v] of searchParams.entries()) {
      query[k] = v;
    }
    return { path: normalizedPath, query };
  }

  _onHashChange() {
    this.resolve();
  }

  _runCleanup() {
    if (typeof this.currentCleanup === 'function') {
      try {
        this.currentCleanup();
      } catch (err) {
        console.error('[Router] Cleanup error:', err);
      }
      this.currentCleanup = null;
    }
  }

  async resolve() {
    this._runCleanup();
    const { path, query } = this.getCurrentRouteInfo();

    let matchedRoute = null;
    let params = {};

    for (const route of this.routes) {
      const match = matchPath(route.pattern, path);
      if (match) {
        matchedRoute = route;
        params = match;
        break;
      }
    }

    for (const listener of this.listeners) {
      try {
        listener({ path, query, params });
      } catch (err) {
        console.error('[Router] Listener error:', err);
      }
    }

    window.scrollTo({ top: 0, behavior: 'instant' });

    try {
      if (matchedRoute) {
        const cleanup = await matchedRoute.handler({ path, params, query });
        if (typeof cleanup === 'function') {
          this.currentCleanup = cleanup;
        }
      } else if (this.notFoundHandler) {
        const cleanup = await this.notFoundHandler({ path, params, query });
        if (typeof cleanup === 'function') {
          this.currentCleanup = cleanup;
        }
      }
    } catch (err) {
      console.error('[Router] Render error:', err);
    }
  }
}

function matchPath(pattern, actualPath) {
  if (pattern === actualPath) return {};
  const patternParts = pattern.split('/').filter(Boolean);
  const actualParts = actualPath.split('/').filter(Boolean);
  if (patternParts.length !== actualParts.length) return null;

  const params = {};
  for (let i = 0; i < patternParts.length; i += 1) {
    const p = patternParts[i];
    const a = actualParts[i];
    if (p.startsWith(':')) {
      params[p.slice(1)] = decodeURIComponent(a);
    } else if (p !== a) {
      return null;
    }
  }
  return params;
}
