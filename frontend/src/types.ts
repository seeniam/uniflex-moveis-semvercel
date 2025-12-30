
export interface Product {
  id: string;
  name: string;
  slug: string;
  category: string;
  price: number;
  promoPrice?: number;
  maxInstallments: number;
  description: string;
  specifications: Record<string, string>;
  images: string[];
  seo: {
    title: string;
    description: string;
  };
}

// Added Category interface to fix missing export error
export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface SiteSettings {
  contact: {
    phones: string[];
    whatsapp: string;
    hours: string;
  };
  features: {
    freeShipping: boolean;
    freeAssembly: boolean;
  };
}

export enum PaymentMethod {
  CREDIT_CARD = 'credit_card',
  PIX = 'pix'
}

export interface CheckoutData {
  fullName: string;
  email: string;
  phone: string;
  cpf: string;
  address: {
    street: string;
    number: string;
    complement?: string;
    neighborhood: string;
    city: string;
    state: string;
    zip: string;
  };
  paymentMethod: PaymentMethod;
  cardToken?: string;
  installments?: number;
}

export interface HomeContent {
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
}

export interface PaymentResponse {
  id: string;
  status: 'approved' | 'pending' | 'in_process' | 'rejected' | 'cancelled';
  status_detail: string;
  pix?: {
    qr_code: string;
    qr_code_base64: string;
    ticket_url: string;
  };
}