
import React from 'react';
import { SiteSettings } from '../types';

interface FooterProps {
  settings: SiteSettings;
}

const Footer: React.FC<FooterProps> = ({ settings }) => {
  return (
    <footer className="bg-slate-900 text-slate-400 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
        <div>
          <div className="flex items-center gap-2 mb-6">
            <div className="bg-white text-slate-900 p-1 rounded">
              <span className="font-bold text-xl tracking-tighter">UNIFLEX</span>
            </div>
            <span className="font-bold text-xl text-white">MÓVEIS</span>
          </div>
          <p className="text-sm leading-relaxed mb-6">
            Especialistas em transformar ambientes corporativos com ergonomia, 
            design e durabilidade. Há mais de 15 anos oferecendo as melhores 
            soluções para escritórios no Maranhão.
          </p>
        </div>

        <div>
          <h4 className="text-white font-bold mb-6">ATENDIMENTO</h4>
          <ul className="space-y-4 text-sm">
            <li className="flex items-start gap-3">
              <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
              <div>
                {settings.contact.phones.map(p => <p key={p}>{p}</p>)}
              </div>
            </li>
            <li className="flex items-start gap-3">
               <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
               <p>{settings.contact.hours}</p>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-bold mb-6">INSTITUCIONAL</h4>
          <ul className="space-y-4 text-sm">
            <li><button className="hover:text-white transition-colors">Quem Somos</button></li>
            <li><button className="hover:text-white transition-colors">Portfólio</button></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-bold mb-6">PAGAMENTO</h4>
          <div className="grid grid-cols-4 gap-4 grayscale opacity-60">
             <div className="bg-white p-1 rounded h-8 flex items-center justify-center text-[8px] text-black font-bold">VISA</div>
             <div className="bg-white p-1 rounded h-8 flex items-center justify-center text-[8px] text-black font-bold">MASTER</div>
             <div className="bg-white p-1 rounded h-8 flex items-center justify-center text-[8px] text-black font-bold">PIX</div>
             <div className="bg-white p-1 rounded h-8 flex items-center justify-center text-[8px] text-black font-bold">ELO</div>
          </div>
          {settings.features.freeShipping && (
            <div className="mt-8">
              <h4 className="text-white font-bold mb-2">ENTREGA</h4>
              <p className="text-xs text-green-500 font-bold uppercase tracking-widest">Entrega & Montagem Grátis*</p>
              <p className="text-[10px] mt-1">*Consulte condições para sua região.</p>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-800 pt-8 text-center text-xs">
        <p>© 2024 UNIFLEX MÓVEIS LTDA. Todos os direitos reservados.</p>
      </div>
    </footer>
  );
};

export default Footer;
