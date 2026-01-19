import React from 'react';
import { Check } from 'lucide-react';

interface RulesModalProps {
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95">
      {/* Container - NO ANIMATIONS */}
      <div className="bg-slate-900 border-4 border-slate-600 rounded-2xl max-w-lg w-full shadow-2xl p-6 relative">
        <h2 className="text-4xl font-black text-white mb-8 text-center uppercase tracking-widest">
          MISIÓN
        </h2>

        <div className="space-y-6 mb-8">
          {/* Bloque 1 */}
          <div className="flex gap-6 items-center bg-slate-800 p-4 rounded-xl border-2 border-slate-700">
             <div className="text-5xl">💼</div>
             <div>
               <h3 className="font-black text-white text-2xl uppercase">Maletines</h3>
               <p className="text-slate-300 font-bold text-lg leading-tight">Todos tenéis uno cerrado.</p>
             </div>
          </div>

          {/* Bloque 2 */}
          <div className="flex gap-6 items-center bg-slate-800 p-4 rounded-xl border-2 border-slate-700">
             <div className="text-5xl">💣</div>
             <div>
               <h3 className="font-black text-white text-2xl uppercase">Solo 1 Bomba</h3>
               <p className="text-slate-300 font-bold text-lg leading-tight">Si la encuentras, <span className="text-red-500">EXPLOTAS</span>.</p>
             </div>
          </div>

          {/* Bloque 3 */}
          <div className="flex gap-6 items-center bg-slate-800 p-4 rounded-xl border-2 border-slate-700">
             <div className="text-5xl">👆</div>
             <div>
               <h3 className="font-black text-white text-2xl uppercase">Tú eliges</h3>
               <p className="text-slate-300 font-bold text-lg leading-tight">
                 Abre el TUYO o <span className="text-indigo-400">ROBA</span> el de otro.
               </p>
             </div>
          </div>
          
           {/* Bloque 4 */}
           <div className="flex gap-6 items-center bg-slate-800 p-4 rounded-xl border-2 border-slate-700">
             <div className="text-5xl">🏆</div>
             <div>
               <h3 className="font-black text-white text-2xl uppercase">Ganar</h3>
               <p className="text-slate-300 font-bold text-lg leading-tight">Sé el último jugador vivo.</p>
             </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black text-2xl py-6 rounded-2xl flex items-center justify-center gap-3 border-b-8 border-emerald-800 active:border-b-0 active:translate-y-2 transition-all"
        >
          <Check className="w-8 h-8 stroke-[4]" />
          ¡ENTENDIDO!
        </button>
      </div>
    </div>
  );
};