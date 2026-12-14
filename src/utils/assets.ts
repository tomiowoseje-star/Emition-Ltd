/**
 * Resolves a local asset path against Vite's BASE_URL so images work both on
 * root deployments (/) and subpath deployments (e.g. GitHub Pages /Emition-Ltd/).
 */
export function resolveAssetUrl(assetPath: string): string {
  if (!assetPath) {
    return '';
  }

  // Leave external URLs and data/blob URIs untouched
  if (/^(?:https?:|data:|blob:|\/\/)/i.test(assetPath)) {
    return assetPath;
  }

  const base =
    (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || './';
  const normalizedBase =
    base === '.' || base === './'
      ? './'
      : base.endsWith('/')
        ? base
        : `${base}/`;

  // Avoid double-prefixing if already prefixed with a non-root base
  if (
    normalizedBase !== './' &&
    normalizedBase !== '/' &&
    assetPath.startsWith(normalizedBase)
  ) {
    return assetPath;
  }

  const cleanPath = assetPath.replace(/^(?:\.\/|\/)+/, '');
  return `${normalizedBase}${cleanPath}`;
}
