import React from 'react';
import { ReceiptData } from '../types';
import { Store, ShoppingCart, Info, Barcode } from 'lucide-react';

interface ReceiptViewProps {
  data: ReceiptData;
}

const ReceiptView: React.FC<ReceiptViewProps> = ({ data }) => {
  const currentDate = new Date().toLocaleDateString('tr-TR');
  const currentTime = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="relative mx-auto w-full max-w-[380px] filter drop-shadow-xl animate-fade-in-up">
      {/* Receipt Paper */}
      <div className="bg-[#fdfbf7] relative">
        
        {/* Top Jagged Edge */}
        <div 
            className="absolute -top-3 left-0 w-full h-4 bg-[#fdfbf7]"
            style={{
                maskImage: 'linear-gradient(45deg, transparent 50%, black 50%), linear-gradient(-45deg, transparent 50%, black 50%)',
                maskSize: '16px 16px',
                maskRepeat: 'repeat-x',
                WebkitMaskImage: 'linear-gradient(45deg, transparent 50%, black 50%), linear-gradient(-45deg, transparent 50%, black 50%)',
                WebkitMaskSize: '16px 16px',
                WebkitMaskRepeat: 'repeat-x',
                WebkitMaskPosition: '0 100%'
            }}
        ></div>

        <div className="px-6 py-8 font-receipt text-gray-800">
            {/* Header */}
            <div className="flex flex-col items-center mb-6 border-b-2 border-dashed border-gray-300 pb-6">
                <div className="w-12 h-12 bg-gray-800 rounded-full flex items-center justify-center text-[#fdfbf7] mb-3 shadow-md">
                    <Store className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-bold uppercase tracking-widest text-center">{data.store_name}</h2>
                <div className="text-xs text-gray-500 mt-2 text-center space-y-1">
                    <p>FİŞ NO: #00{Math.floor(Math.random() * 9000) + 1000}</p>
                    <p>{currentDate} - {currentTime}</p>
                </div>
            </div>

            {/* Items List */}
            <div className="mb-6">
                <div className="flex justify-between text-xs font-bold uppercase border-b border-gray-800 pb-2 mb-3">
                    <span>Açıklama</span>
                    <span>Tutar</span>
                </div>
                <div className="space-y-3">
                    {data.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-start text-sm group">
                            <div className="flex flex-col">
                                <span className="font-semibold">{item.item}</span>
                                <span className="text-[10px] text-gray-500 uppercase tracking-wider">{item.kategori}</span>
                            </div>
                            <span className="font-bold">{item.price.toFixed(2)}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Total Section */}
            <div className="border-t-2 border-dashed border-gray-800 pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                    <span>ARA TOPLAM</span>
                    <span>{(data.total_spent * 0.82).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                    <span>KDV (%18)</span>
                    <span>{(data.total_spent * 0.18).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xl font-bold mt-4 pt-2 border-t border-gray-300">
                    <span>TOPLAM</span>
                    <span>{data.total_spent.toFixed(2)} ₺</span>
                </div>
            </div>

            {/* Footer */}
            <div className="mt-8 text-center space-y-4">
                <div className="flex flex-col items-center justify-center opacity-70">
                    <Barcode className="w-32 h-12 mb-1" />
                    <span className="text-[10px] tracking-[0.5em]">1234567890</span>
                </div>
                <p className="text-[10px] text-gray-500 uppercase">
                    Bizi tercih ettiğiniz için teşekkürler!
                </p>
            </div>
        </div>

        {/* Bottom Jagged Edge */}
        <div 
            className="absolute -bottom-3 left-0 w-full h-4 bg-[#fdfbf7]"
            style={{
                transform: 'rotate(180deg)',
                maskImage: 'linear-gradient(45deg, transparent 50%, black 50%), linear-gradient(-45deg, transparent 50%, black 50%)',
                maskSize: '16px 16px',
                maskRepeat: 'repeat-x',
                WebkitMaskImage: 'linear-gradient(45deg, transparent 50%, black 50%), linear-gradient(-45deg, transparent 50%, black 50%)',
                WebkitMaskSize: '16px 16px',
                WebkitMaskRepeat: 'repeat-x',
                WebkitMaskPosition: '0 100%'
            }}
        ></div>
      </div>
    </div>
  );
};

export default ReceiptView;