import { existsSync, readdirSync } from 'node:fs';
import { defineConfig } from 'vite';

const photosDirectory = new URL('./public/photos/', import.meta.url);
const photoFiles = existsSync(photosDirectory)
  ? readdirSync(photosDirectory, { withFileTypes: true })
    .filter(entry => entry.isFile() && /^(restaurant|express|mart)-.+\.webp$/i.test(entry.name) && !/-full\.webp$/i.test(entry.name))
    .map(entry => entry.name)
    .sort((first, second) => first.localeCompare(second, undefined, { numeric: true }))
  : [];

export default defineConfig({
  define: {
    __BUSINESS_GALLERY_PHOTOS__: JSON.stringify(photoFiles),
  },
});
