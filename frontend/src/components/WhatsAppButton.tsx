
import React from 'react';

interface WhatsAppButtonProps {
  whatsapp?: string;
}

const WhatsAppButton: React.FC<WhatsAppButtonProps> = ({ whatsapp }) => {
  if (!whatsapp) return null;
  
  const message = encodeURIComponent("Olá! Gostaria de mais informações sobre os móveis da Uniflex.");
  const url = `https://api.whatsapp.com/send/?phone=${whatsapp}&text=${message}&type=phone_number&app_absent=0`;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 bg-green-500 text-white p-4 rounded-full shadow-2xl hover:bg-green-600 transition-all transform hover:scale-110 flex items-center justify-center"
      aria-label="Falar no WhatsApp"
    >
      <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
        <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.246 2.248 3.484 5.232 3.484 8.412-.003 6.557-5.338 11.892-11.893 11.892-1.997-.001-3.951-.5-5.688-1.448l-6.309 1.656zm6.224-3.82c1.516.903 3.009 1.357 4.547 1.357 5.404 0 9.802-4.397 9.803-9.802 0-2.62-1.02-5.083-2.871-6.934-1.852-1.851-4.315-2.87-6.935-2.871-5.407 0-9.805 4.399-9.805 9.804 0 1.803.495 3.562 1.435 5.101l-.953 3.481 3.579-.936zm11.362-7.38c-.28-.141-1.654-.816-1.91-.908-.255-.092-.441-.138-.627.141-.186.279-.718.908-.88 1.092-.162.185-.325.208-.605.068-.28-.141-1.182-.435-2.251-1.389-.831-.742-1.391-1.658-1.554-1.938-.163-.28-.017-.431.123-.571.126-.126.279-.325.42-.488.14-.162.186-.279.28-.464.093-.186.046-.349-.023-.489-.069-.141-.627-1.512-.858-2.071-.225-.544-.452-.47-.624-.479-.161-.008-.348-.01-.534-.01s-.488.07-.744.349c-.256.279-.976.953-.976 2.325s1.001 2.697 1.14 2.883c.139.186 1.97 3.008 4.773 4.212.668.286 1.19.457 1.597.587.67.213 1.28.183 1.762.111.538-.079 1.654-.675 1.886-1.326.232-.651.232-1.209.162-1.326-.07-.116-.256-.185-.536-.326z"/>
      </svg>
    </a>
  );
};

export default WhatsAppButton;
