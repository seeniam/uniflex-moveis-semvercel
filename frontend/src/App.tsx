import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import ProductCard from './components/ProductCard';
import CartDrawer from './components/CartDrawer';
import WhatsAppButton from './components/WhatsAppButton';
import Footer from './components/Footer';
import CheckoutForm from './components/CheckoutForm';
import { CartProvider } from './lib/CartContext';
import { Product, SiteSettings, HomeContent } from '../../types';
import { getProducts, getSiteSettings, getHomeData } from './lib/prismic';
import * as prismic from '@prismicio/client';

const App: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [home, setHome] = useState<HomeContent | null>(null);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState<'home' | 'product' | 'checkout' | 'success'>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Helper robusto para evitar o Erro #31 do React e tratar RichText/KeyText
  const safeText = (field: any): string => {
    if (!field) return '';
    if (typeof field === 'string') return field;
    if (Array.isArray(field)) {
      // Se for um array de RichText do Prismic
      if (field.length > 0 && typeof field[0] === 'object') {
        // Fix: Use "as any" to satisfy the Prismic RichTextField type which might expect a non-empty array [RTNode, ...RTNode[]]
        return prismic.asText(field as any);
      }
      return field.join(' ');
    }
    if (typeof field === 'object' && field.text !== undefined) return field.text;
    return String(field || '');
  };

  // Helper para extrair URL de imagem de forma resiliente
  const safeImage = (imageField: any): string | null => {
    if (!imageField) return null;
    // Tenta URL direta, depois tenta dentro de 'main' (comum no Prismic quando há constraints)
    return imageField.url || imageField.main?.url || null;
  };

  useEffect(() => {
    async function loadData() {
      try {
        const [prismicProducts, prismicSettings, prismicHome] = await Promise.all([
          getProducts(),
          getSiteSettings(),
          getHomeData()
        ]);

        // Mapeamento de Produtos
        const mappedProducts: Product[] = (prismicProducts || []).map((p: any) => {
          const data = p.data || {};
          let images: string[] = [];
          
          if (Array.isArray(data.images)) {
            images = data.images
              .map((img: any) => safeImage(img.image_item) || safeImage(img.image))
              .filter(Boolean) as string[];
          }
          
          if (images.length === 0) {
            const fallbackImg = safeImage(data.image) || safeImage(data.main_image) || safeImage(data.thumbnail);
            if (fallbackImg) images = [fallbackImg];
          }

          if (images.length === 0) {
            images = [`https://via.placeholder.com/800x800?text=${encodeURIComponent(safeText(data.name) || 'Sem Imagem')}`];
          }

          return {
            id: p.id,
            slug: p.uid || p.id,
            name: safeText(data.name) || 'Produto sem nome',
            category: safeText(data.category) || 'Geral',
            price: Number(data.price || 0),
            promoPrice: data.promo_price ? Number(data.promo_price) : undefined,
            maxInstallments: data.installments || 12,
            description: safeText(data.description),
            specifications: Array.isArray(data.specifications) 
              ? data.specifications.reduce((acc: any, item: any) => {
                  if (item.label) {
                    acc[safeText(item.label)] = safeText(item.value);
                  }
                  return acc;
                }, {})
              : {},
            images,
            seo: {
              title: safeText(data.seo_title),
              description: safeText(data.seo_description)
            }
          };
        });

        const mappedSettings: SiteSettings = prismicSettings?.data ? {
          contact: {
            phones: Array.isArray(prismicSettings.data.phone_list)
              ? prismicSettings.data.phone_list.map((p: any) => safeText(p.phone_number)).filter(Boolean)
              : ['(98) 3248-2302'],
            whatsapp: safeText(prismicSettings.data.whatsapp) || '5598985064982',
            hours: safeText(prismicSettings.data.hours) || '8:00 às 18:00'
          },
          features: {
            freeShipping: !!prismicSettings.data.free_shipping,
            freeAssembly: !!prismicSettings.data.free_assembly
          }
        } : {
          contact: { phones: ['(98) 3248-2302'], whatsapp: '5598985064982', hours: '8:00 às 18:00' },
          features: { freeShipping: true, freeAssembly: true }
        };

        const mappedHome: HomeContent = prismicHome?.data ? {
          heroTitle: safeText(prismicHome.data.hero_title) || 'Sua produtividade começa aqui.',
          heroSubtitle: safeText(prismicHome.data.hero_subtitle) || 'Móveis ergonômicos e design de alto padrão.',
          heroImage: safeImage(prismicHome.data.hero_image) || 'https://picsum.photos/seed/office-hero/800/600'
        } : {
          heroTitle: 'Sua produtividade começa aqui.',
          heroSubtitle: 'Móveis ergonômicos e design de alto padrão para transformar seu ambiente de trabalho.',
          heroImage: 'https://picsum.photos/seed/office-hero/800/600'
        };

        setProducts(mappedProducts);
        setSettings(mappedSettings);
        setHome(mappedHome);
      } catch (err) {
        console.error("Erro fatal ao carregar dados do Prismic:", err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const scrollToCatalog = () => {
    const catalogSection = document.getElementById('catalog-section');
    const header = document.querySelector('header');
    
    if (catalogSection) {
      // Cálculo preciso da posição considerando o header fixo e um pequeno respiro (20px)
      const headerHeight = header?.offsetHeight || 80;
      const elementPosition = catalogSection.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerHeight - 20;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-[#003366] border-t-transparent rounded-full animate-spin"></div>
          <p className="text-[#003366] font-bold animate-pulse">Carregando Uniflex...</p>
        </div>
      </div>
    );
  }

  const handleViewProduct = (product: Product) => {
    setSelectedProduct(product);
    setCurrentPage('product');
    window.scrollTo(0, 0);
  };

  const handleCheckout = () => {
    setIsCartOpen(false);
    setCurrentPage('checkout');
    window.scrollTo(0, 0);
  };

  const whatsappNumber = settings?.contact?.whatsapp || '5598985064982';
  const whatsappContactUrl = `https://api.whatsapp.com/send/?phone=${whatsappNumber}&text=${encodeURIComponent("Olá! Gostaria de falar com um consultor da Uniflex Móveis.")}&type=phone_number&app_absent=0`;

  return (
    <CartProvider>
      <div className="min-h-screen flex flex-col">
        {settings && (
          <Header 
            settings={settings}
            onCartClick={() => setIsCartOpen(true)} 
            onHomeClick={() => { setCurrentPage('home'); setSelectedProduct(null); }} 
          />
        )}

        <main className="flex-grow">
          {currentPage === 'home' && home && (
            <div>
              <section className="relative bg-[#F3F4F6] py-20 px-4">
                <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                  <div>
                    <h1 className="text-4xl md:text-6xl font-black text-[#003366] leading-tight mb-6">
                      {home.heroTitle}
                    </h1>
                    <p className="text-lg text-slate-600 mb-8 max-w-lg">
                      {home.heroSubtitle}
                    </p>
                    <div className="flex gap-4">
                      <button 
                        onClick={scrollToCatalog}
                        className="bg-[#003366] text-white px-8 py-4 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all"
                      >
                        Ver Catálogo
                      </button>
                      <a 
                        href={whatsappContactUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-white text-[#003366] border-2 border-[#003366] px-8 py-4 rounded-xl font-bold hover:bg-slate-50 text-center flex items-center justify-center"
                      >
                        Fale Conosco
                      </a>
                    </div>
                  </div>
                  <div className="hidden lg:block relative h-[400px]">
                    <img 
                      src={home.heroImage} 
                      alt="Escritório Uniflex" 
                      className="rounded-2xl shadow-2xl w-full h-full object-cover"
                    />
                    <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-2xl shadow-xl border border-slate-100">
                       <p className="text-[#003366] font-bold text-2xl">Maranhão</p>
                       <p className="text-slate-400 text-sm">Entrega em até 48h</p>
                    </div>
                  </div>
                </div>
              </section>

              <section id="catalog-section" className="py-20 px-4 max-w-7xl mx-auto scroll-mt-24">
                <div className="flex justify-between items-end mb-12">
                  <div>
                    <h2 className="text-3xl font-black text-slate-900">Móveis em Destaque</h2>
                    <p className="text-slate-500">As melhores opções para seu projeto corporate.</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                  {products.map(product => (
                    <ProductCard key={product.id} product={product} onViewDetails={handleViewProduct} />
                  ))}
                  {products.length === 0 && (
                    <div className="col-span-full text-center py-20 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                      <p className="text-slate-400">Nenhum produto encontrado no catálogo do Prismic.</p>
                    </div>
                  )}
                </div>
              </section>
            </div>
          )}

          {currentPage === 'product' && selectedProduct && (
            <div className="max-w-7xl mx-auto px-4 py-12">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="space-y-4">
                  <div className="aspect-square rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
                    <img src={selectedProduct.images[0]} alt={selectedProduct.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="grid grid-cols-4 gap-4">
                    {selectedProduct.images.map((img, i) => (
                      <div key={i} className="aspect-square rounded-lg border border-slate-200 overflow-hidden bg-white">
                        <img src={img} alt="" className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="mb-8">
                    <span className="text-[#003366] font-bold text-sm uppercase tracking-widest">{selectedProduct.category}</span>
                    <h1 className="text-4xl font-black text-slate-900 mt-2 mb-4">{selectedProduct.name}</h1>
                    <div className="flex items-center gap-4 mb-6">
                       <span className="text-3xl font-bold text-slate-900">
                          {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(selectedProduct.promoPrice || selectedProduct.price)}
                       </span>
                       {selectedProduct.promoPrice && (
                         <span className="text-xl text-slate-400 line-through">
                           {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(selectedProduct.price)}
                         </span>
                       )}
                    </div>
                    <p className="text-slate-600 leading-relaxed mb-8 whitespace-pre-line">{selectedProduct.description}</p>
                    <div className="bg-green-50 border border-green-100 p-4 rounded-xl flex items-center gap-3 mb-8">
                      <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                      <div>
                        <p className="text-green-800 font-bold text-sm">Pronta Entrega</p>
                        <p className="text-green-700 text-xs">Montagem gratuita para toda São Luís</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => {
                        window.open(`https://api.whatsapp.com/send/?phone=${whatsappNumber}&text=${encodeURIComponent(`Olá! Tenho interesse no produto: ${selectedProduct.name}`)}`, '_blank');
                      }}
                      className="w-full bg-[#003366] text-white py-5 rounded-2xl font-bold text-xl shadow-xl hover:bg-[#004080] transition-all mb-4"
                    >
                      CONSULTAR DISPONIBILIDADE
                    </button>
                  </div>
                  
                  <div className="border-t pt-8">
                    <h3 className="font-bold text-slate-800 mb-4">Especificações Técnicas</h3>
                    <div className="grid grid-cols-2 gap-4">
                      {Object.entries(selectedProduct.specifications).length > 0 ? (
                        Object.entries(selectedProduct.specifications).map(([key, val]) => (
                          <div key={key} className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                            <p className="text-xs text-slate-400 font-bold uppercase">{key}</p>
                            <p className="text-sm font-semibold text-slate-700">{val}</p>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-slate-400 col-span-2 italic">Especificações detalhadas sob consulta.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {currentPage === 'checkout' && (
            <div className="bg-slate-50 py-12 px-4">
               <CheckoutForm onSuccess={() => setCurrentPage('success')} />
            </div>
          )}

          {currentPage === 'success' && (
            <div className="max-w-xl mx-auto text-center py-24 px-4">
              <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8">
                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
              </div>
              <h1 className="text-3xl font-black text-slate-900 mb-4">Pedido Enviado!</h1>
              <p className="text-slate-600 mb-12">
                Recebemos sua solicitação. Um de nossos consultores entrará em contato via WhatsApp para finalizar os detalhes do pagamento e entrega.
              </p>
              <button 
                onClick={() => setCurrentPage('home')}
                className="bg-[#003366] text-white px-12 py-4 rounded-xl font-bold shadow-lg"
              >
                Voltar para a Loja
              </button>
            </div>
          )}
        </main>

        {settings && <Footer settings={settings} />}
        
        <CartDrawer 
          isOpen={isCartOpen} 
          onClose={() => setIsCartOpen(false)} 
          onCheckout={handleCheckout} 
        />
        
        {settings && <WhatsAppButton whatsapp={settings.contact.whatsapp} />}
      </div>
    </CartProvider>
  );
};

export default App;