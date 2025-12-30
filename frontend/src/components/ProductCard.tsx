
import React from 'react';
import { Product } from '../types';
import { useCart } from '../lib/CartContext';

interface ProductCardProps {
  product: Product;
  onViewDetails: (p: Product) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onViewDetails }) => {
  const { addToCart } = useCart();

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden group hover:shadow-md transition-shadow">
      <div 
        className="relative aspect-square overflow-hidden bg-slate-100 cursor-pointer"
        onClick={() => onViewDetails(product)}
      >
        <img 
          src={product.images[0]} 
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {product.promoPrice && (
          <div className="absolute top-4 left-4 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full">
            OFERTA
          </div>
        )}
      </div>

      <div className="p-5">
        <div className="text-xs font-bold text-[#003366] uppercase mb-1">{product.category}</div>
        <h3 
          className="text-lg font-semibold text-slate-800 line-clamp-1 mb-2 cursor-pointer hover:text-[#003366]"
          onClick={() => onViewDetails(product)}
        >
          {product.name}
        </h3>
        
        <div className="mb-4">
          {product.promoPrice ? (
            <div className="flex flex-col">
              <span className="text-sm text-slate-400 line-through">{formatCurrency(product.price)}</span>
              <span className="text-2xl font-bold text-red-600">{formatCurrency(product.promoPrice)}</span>
            </div>
          ) : (
            <div className="text-2xl font-bold text-slate-900">{formatCurrency(product.price)}</div>
          )}
          <p className="text-xs text-slate-500 mt-1">
            Ou {product.maxInstallments}x de {formatCurrency((product.promoPrice || product.price) / product.maxInstallments)} sem juros
          </p>
        </div>

        <div className="flex gap-2">
          <button 
            onClick={() => addToCart(product)}
            className="flex-1 bg-[#003366] text-white py-2.5 rounded-lg font-bold text-sm hover:bg-[#004080] transition-colors"
          >
            ADICIONAR
          </button>
          <button 
            onClick={() => onViewDetails(product)}
            className="px-3 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
