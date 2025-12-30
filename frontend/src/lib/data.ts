
import { Product, Category } from '../types';

export const CATEGORIES: Category[] = [
  { id: '1', name: 'Cadeiras', slug: 'cadeiras' },
  { id: '2', name: 'Mesas', slug: 'mesas' },
  { id: '3', name: 'Armários', slug: 'armarios' },
  { id: '4', name: 'Estações de Trabalho', slug: 'estacoes-trabalho' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'Cadeira Ergonômica Executive Pro',
    slug: 'cadeira-ergonomica-executive-pro',
    category: 'Cadeiras',
    price: 1249.90,
    promoPrice: 989.00,
    maxInstallments: 12,
    description: 'A Cadeira Executive Pro oferece o máximo de conforto para longas jornadas de trabalho. Com ajuste lombar dinâmico e braços 4D.',
    specifications: {
      'Material': 'Mesh de alta resistência',
      'Base': 'Alumínio polido',
      'Garantia': '5 anos',
      'Peso Máximo': '150kg'
    },
    images: ['https://picsum.photos/seed/chair1/800/800', 'https://picsum.photos/seed/chair2/800/800'],
    seo: {
      title: 'Cadeira Ergonômica Executive Pro | Uniflex Móveis',
      description: 'Melhore sua postura com a Cadeira Executive Pro. Design moderno e ergonomia certificada.'
    }
  },
  {
    id: 'p2',
    name: 'Mesa de Reunião Infinity 240',
    slug: 'mesa-reuniao-infinity-240',
    category: 'Mesas',
    price: 2450.00,
    maxInstallments: 10,
    description: 'Mesa de reunião robusta com calhas integradas para fiação. Ideal para salas de diretoria.',
    specifications: {
      'Dimensões': '240cm x 110cm',
      'Tampo': 'MDF 40mm',
      'Capacidade': '8 pessoas'
    },
    images: ['https://picsum.photos/seed/table1/800/800'],
    seo: {
      title: 'Mesa de Reunião Infinity 240 | Uniflex Móveis',
      description: 'Elegância e funcionalidade para suas reuniões corporativas.'
    }
  },
  {
    id: 'p3',
    name: 'Armário Baixo Credenza Duo',
    slug: 'armario-baixo-credenza-duo',
    category: 'Armários',
    price: 680.00,
    promoPrice: 599.00,
    maxInstallments: 6,
    description: 'Armário organizador com portas de correr e prateleiras ajustáveis.',
    specifications: {
      'Material': 'MDP 18mm',
      'Tranca': 'Cilindro com chave',
      'Cor': 'Carvalho/Grafite'
    },
    images: ['https://picsum.photos/seed/cabinet1/800/800'],
    seo: {
      title: 'Armário Baixo Credenza Duo | Uniflex Móveis',
      description: 'Organização inteligente para seu escritório.'
    }
  },
  {
    id: 'p4',
    name: 'Estação de Trabalho Connect 4P',
    slug: 'estacao-trabalho-connect-4p',
    category: 'Estações de Trabalho',
    price: 3890.00,
    maxInstallments: 12,
    description: 'Estação completa para 4 colaboradores com divisórias em vidro e eletrificação completa.',
    specifications: {
      'Configuração': '4 postos',
      'Divisórias': 'Vidro temperado 6mm',
      'Fiação': 'Sistema sob o tampo'
    },
    images: ['https://picsum.photos/seed/workstation1/800/800'],
    seo: {
      title: 'Estação de Trabalho Connect 4P | Uniflex Móveis',
      description: 'Produtividade e colaboração em um só lugar.'
    }
  }
];
