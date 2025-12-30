
import React, { useState, useEffect } from 'react';
import { PaymentMethod, PaymentResponse } from '../types';
import { useCart } from '../lib/CartContext';

// Declaração do SDK do Mercado Pago disponível via script no index.html
declare var MercadoPago: any;

interface CheckoutFormProps {
  onSuccess: () => void;
}

const CheckoutForm: React.FC<CheckoutFormProps> = ({ onSuccess }) => {
  const { total, cartItems, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [paymentResult, setPaymentResult] = useState<PaymentResponse | null>(null);
  const [mp, setMp] = useState<any>(null);

  const [formData, setFormData] = useState<any>({
    fullName: '',
    email: '',
    phone: '',
    cpf: '',
    address: {
      street: '',
      number: '',
      neighborhood: '',
      city: '',
      state: '',
      zip: '',
    },
    paymentMethod: PaymentMethod.PIX,
    // Dados de Cartão (Nunca salvos no banco, apenas usados para gerar token)
    card: {
      number: '',
      name: '',
      expiry: '',
      cvv: '',
      installments: 1
    }
  });

  useEffect(() => {
    // Inicializa o SDK do Mercado Pago com sua PUBLIC_KEY
    if (typeof MercadoPago !== 'undefined') {
      const instance = new MercadoPago('TEST-167e9721-eb99-44e3-b1ee-93e45208a21c');
      setMp(instance);
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData((prev: any) => ({
        ...prev,
        [parent]: { ...prev[parent], [child]: value }
      }));
    } else {
      setFormData((prev: any) => ({ ...prev, [name]: value }));
    }
  };

  const processCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let cardToken = undefined;

      // Se for cartão, geramos o token seguro via SDK
      if (formData.paymentMethod === PaymentMethod.CREDIT_CARD) {
        const [month, year] = formData.card.expiry.split('/');
        const tokenResponse = await mp.createCardToken({
          cardNumber: formData.card.number.replace(/\s/g, ''),
          cardholderName: formData.card.name,
          cardExpirationMonth: month,
          cardExpirationYear: '20' + year,
          securityCode: formData.card.cvv,
          identificationType: 'CPF',
          identificationNumber: formData.cpf.replace(/\D/g, ''),
        });
        cardToken = tokenResponse.id;
      }

      // Enviamos para o NOSSO backend
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cartItems,
          payer: formData,
          paymentMethod: formData.paymentMethod,
          cardToken: cardToken,
          installments: formData.card.installments
        })
      });

      const result: PaymentResponse = await response.json();
      setPaymentResult(result);

      if (result.status === 'approved') {
        clearCart();
        onSuccess();
      }
    } catch (err: any) {
      alert("Falha no pagamento: " + (err.message || "Tente novamente."));
    } finally {
      setLoading(false);
    }
  };

  // UI DE SUCESSO PIX
  if (paymentResult?.status === 'pending' && paymentResult.pix) {
    return (
      <div className="max-w-md mx-auto bg-white p-8 rounded-2xl shadow-xl text-center animate-fade-in">
        <div className="w-16 h-16 bg-blue-50 text-[#003366] rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
        </div>
        <h2 className="text-2xl font-black text-[#003366] mb-2">Aguardando Pagamento</h2>
        <p className="text-slate-500 text-sm mb-8">Escaneie o código PIX abaixo para concluir sua compra de {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(total)}</p>
        
        <div className="bg-slate-50 p-6 rounded-2xl mb-6 border-2 border-dashed border-slate-200">
          <img src={`data:image/png;base64,${paymentResult.pix.qr_code_base64}`} alt="QR Code PIX" className="mx-auto w-48 h-48" />
        </div>

        <button 
          onClick={() => {
            navigator.clipboard.writeText(paymentResult.pix!.qr_code);
            alert("Código Copiado!");
          }}
          className="w-full bg-[#003366] text-white py-4 rounded-xl font-bold shadow-lg hover:bg-[#002244] transition-all"
        >
          COPIAR CÓDIGO PIX
        </button>
        <p className="mt-4 text-[10px] text-slate-400">O status será atualizado automaticamente após a compensação.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100">
      <div className="p-8 md:p-12">
        <h2 className="text-3xl font-black text-slate-900 mb-8">Checkout Seguro</h2>
        
        <form onSubmit={processCheckout} className="space-y-10">
          {/* Seção 1: Dados Pessoais */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Informações Pessoais</label>
              <input required name="fullName" placeholder="Nome Completo" onChange={handleInputChange} className="w-full bg-slate-50 border-none rounded-xl px-4 py-4 text-sm focus:ring-2 focus:ring-[#003366] outline-none" />
              <input required name="email" type="email" placeholder="E-mail" onChange={handleInputChange} className="w-full bg-slate-50 border-none rounded-xl px-4 py-4 text-sm focus:ring-2 focus:ring-[#003366] outline-none" />
              <div className="grid grid-cols-2 gap-4">
                <input required name="cpf" placeholder="CPF" onChange={handleInputChange} className="bg-slate-50 border-none rounded-xl px-4 py-4 text-sm outline-none" />
                <input required name="phone" placeholder="WhatsApp" onChange={handleInputChange} className="bg-slate-50 border-none rounded-xl px-4 py-4 text-sm outline-none" />
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Endereço de Entrega</label>
              <div className="grid grid-cols-3 gap-2">
                <input required name="address.zip" placeholder="CEP" onChange={handleInputChange} className="col-span-1 bg-slate-50 border-none rounded-xl px-4 py-4 text-sm outline-none" />
                <input required name="address.street" placeholder="Rua" onChange={handleInputChange} className="col-span-2 bg-slate-50 border-none rounded-xl px-4 py-4 text-sm outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input required name="address.number" placeholder="Número" onChange={handleInputChange} className="bg-slate-50 border-none rounded-xl px-4 py-4 text-sm outline-none" />
                <input required name="address.neighborhood" placeholder="Bairro" onChange={handleInputChange} className="bg-slate-50 border-none rounded-xl px-4 py-4 text-sm outline-none" />
              </div>
            </div>
          </div>

          {/* Seção 2: Pagamento */}
          <div className="pt-8 border-t border-slate-100">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest block mb-6">Forma de Pagamento</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              <button 
                type="button"
                onClick={() => setFormData((p: any) => ({ ...p, paymentMethod: PaymentMethod.PIX }))}
                className={`p-6 rounded-2xl border-2 transition-all text-left flex items-center gap-4 ${formData.paymentMethod === PaymentMethod.PIX ? 'border-[#003366] bg-blue-50' : 'border-slate-100 bg-white'}`}
              >
                <div className="bg-[#003366] text-white p-2 rounded-lg font-bold">PIX</div>
                <div>
                  <p className="font-bold text-slate-900">PIX</p>
                  <p className="text-xs text-slate-500">Aprovação imediata</p>
                </div>
              </button>

              <button 
                type="button"
                onClick={() => setFormData((p: any) => ({ ...p, paymentMethod: PaymentMethod.CREDIT_CARD }))}
                className={`p-6 rounded-2xl border-2 transition-all text-left flex items-center gap-4 ${formData.paymentMethod === PaymentMethod.CREDIT_CARD ? 'border-[#003366] bg-blue-50' : 'border-slate-100 bg-white'}`}
              >
                <div className="bg-slate-800 text-white p-2 rounded-lg">💳</div>
                <div>
                  <p className="font-bold text-slate-900">Cartão de Crédito</p>
                  <p className="text-xs text-slate-500">Até 12x sem juros</p>
                </div>
              </button>
            </div>

            {formData.paymentMethod === PaymentMethod.CREDIT_CARD && (
              <div className="bg-slate-50 p-8 rounded-2xl space-y-4 animate-slide-down">
                <input required name="card.number" placeholder="Número do Cartão" onChange={handleInputChange} className="w-full bg-white border-none rounded-xl px-4 py-4 text-sm outline-none shadow-sm" />
                <input required name="card.name" placeholder="Nome Impresso no Cartão" onChange={handleInputChange} className="w-full bg-white border-none rounded-xl px-4 py-4 text-sm outline-none shadow-sm" />
                <div className="grid grid-cols-2 gap-4">
                  <input required name="card.expiry" placeholder="MM/AA" onChange={handleInputChange} className="bg-white border-none rounded-xl px-4 py-4 text-sm outline-none shadow-sm" />
                  <input required name="card.cvv" placeholder="CVV" type="password" maxLength={4} onChange={handleInputChange} className="bg-white border-none rounded-xl px-4 py-4 text-sm outline-none shadow-sm" />
                </div>
                <select name="card.installments" onChange={handleInputChange} className="w-full bg-white border-none rounded-xl px-4 py-4 text-sm outline-none shadow-sm">
                  {[...Array(12)].map((_, i) => (
                    <option key={i} value={i + 1}>{i + 1}x de {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(total / (i + 1))}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="bg-slate-900 p-8 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left">
              <p className="text-slate-400 text-sm">Total do seu investimento</p>
              <p className="text-4xl font-black text-white">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(total)}</p>
            </div>
            <button 
              type="submit" 
              disabled={loading}
              className="w-full md:w-auto px-12 py-5 bg-white text-[#003366] rounded-2xl font-black text-xl hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100"
            >
              {loading ? 'PROCESSANDO...' : formData.paymentMethod === PaymentMethod.PIX ? 'GERAR PIX AGORA' : 'FINALIZAR PAGAMENTO'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CheckoutForm;
