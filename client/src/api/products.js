import { mockWatches } from './mockData';

export const getAllProducts = async () => {
  return Promise.resolve(mockWatches);
};

export const getProductBySlug = async (slug) => {
  const clean = String(slug).toLowerCase();
  const watch = mockWatches.find((item) => item.slug === clean);
  if (!watch) {
    throw new Error('Watch not found');
  }
  return Promise.resolve(watch);
};
