
import * as prismic from '@prismicio/client';

// Em ambientes Vite, as variáveis começam com VITE_ e são acessadas via import.meta.env
// Adicionamos fallback para process.env caso o ambiente seja diferente
// Fix: Cast import.meta to any to allow access to .env property which might not be defined in generic ImportMeta types
const repositoryName = (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_PRISMIC_REPOSITORY) || 
                      (typeof process !== 'undefined' && process.env?.VITE_PRISMIC_REPOSITORY) || 
                      'uniflex-moveis';

export const createClient = (config: prismic.ClientConfig = {}) => {
  if (!repositoryName) {
    console.warn("Prismic Repository Name não configurado. Verifique as variáveis de ambiente.");
  }
  
  const client = prismic.createClient(repositoryName, {
    ...config,
  });
  return client;
};

export const getSiteSettings = async () => {
  const client = createClient();
  try {
    return await client.getSingle('settings');
  } catch (e) {
    console.error("Erro ao buscar settings no Prismic:", e);
    return null;
  }
};

export const getHomeData = async () => {
  const client = createClient();
  try {
    return await client.getSingle('home');
  } catch (e) {
    console.error("Erro ao buscar home no Prismic:", e);
    return null;
  }
};

export const getProducts = async () => {
  const client = createClient();
  try {
    return await client.getAllByType('product', {
      orderings: {
        field: 'document.first_publication_date',
        direction: 'desc',
      },
    });
  } catch (e) {
    console.error("Erro ao buscar produtos no Prismic:", e);
    return [];
  }
};
