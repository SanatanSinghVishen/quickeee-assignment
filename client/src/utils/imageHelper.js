/**
 * Resolves local static watch imagery bundled in client/public/images/watches/
 * with a fallback to the Chronova watch placeholder SVG.
 */
export function getProductImageUrl(imagePath) {
  if (!imagePath) return '/placeholder.svg';

  if (
    imagePath.startsWith('http://') ||
    imagePath.startsWith('https://') ||
    imagePath.startsWith('data:')
  ) {
    return imagePath;
  }

  return imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
}
