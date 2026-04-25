import React, { useState } from 'react';
import { useConfig } from '../contexts/ConfigContext';
import { Key, ShieldCheck, AlertCircle, ShoppingCart } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Activation() {
  const { activateLicense } = useConfig();
  const [key, setKey] = useState('');
  const [error, setError] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleActivate = (e: React.FormEvent) => {
    e.preventDefault();
    if (activateLicense(key)) {
      setSuccess(true);
      setTimeout(() => window.location.reload(), 1500);
    } else {
      setError(true);
      setTimeout(() => setError(false), 3000);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-6 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-blue-900/20 via-gray-900 to-black">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-[2.5rem] shadow-2xl p-10 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 p-8 opacity-5">
          <Key size={120} />
        </div>

        <div className="flex flex-col items-center text-center mb-10">
          <div className="w-20 h-20 bg-blue-600 rounded-3xl flex items-center justify-center text-white shadow-xl shadow-blue-200 mb-6 rotate-3">
            <ShoppingCart size={40} strokeWidth={2.5} />
          </div>
          <h1 className="text-3xl font-black text-gray-900 uppercase tracking-tighter mb-2">Ativar Sistema</h1>
          <p className="text-gray-400 font-medium italic">Insira sua chave de licença comercial</p>
        </div>

        <form onSubmit={handleActivate} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4">Chave de Licença</label>
            <div className="relative">
              <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                value={key}
                onChange={(e) => setKey(e.target.value.toUpperCase())}
                placeholder="XXXX-XXXX-XXXX-XXXX"
                className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-blue-600 focus:outline-none font-bold tracking-widest text-lg transition-all"
                required
              />
            </div>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center gap-2 p-4 bg-red-50 text-red-700 rounded-xl border border-red-100"
              >
                <AlertCircle size={18} />
                <p className="text-xs font-bold uppercase tracking-widest">Chave inválida ou expirada</p>
              </motion.div>
            )}
            {success && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center gap-2 p-4 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-100"
              >
                <ShieldCheck size={18} />
                <p className="text-xs font-bold uppercase tracking-widest">Sistema ativado com sucesso!</p>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="submit"
            className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-blue-100 hover:bg-blue-700 hover:-translate-y-1 transition-all active:scale-95"
          >
            Ativar Agora
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest">
            Não tem uma chave? Entre em contato com o suporte.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
