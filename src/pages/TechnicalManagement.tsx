import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useConfig } from '../contexts/ConfigContext';
import { ShieldAlert, Key, Settings, Users, Database, ArrowLeft, Lock, Printer, CheckCircle2, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { db } from '../lib/firebase';
import { collection, getDocs, updateDoc, doc, setDoc } from 'firebase/firestore';

export default function TechnicalManagement() {
  const navigate = useNavigate();
  const { isTechnicalMode, unlockTechnicalMode } = useAuth();
  const { settings, updateSettings } = useConfig();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [printers, setPrinters] = useState<any[]>([]);
  const [isElectron, setIsElectron] = useState(false);

  useEffect(() => {
    const checkElectron = /electron/i.test(navigator.userAgent);
    setIsElectron(checkElectron);

    if (checkElectron && (window as any).ipcRenderer) {
      (window as any).ipcRenderer.invoke('get-printers').then((list: any[]) => {
        setPrinters(list);
      });
    }
  }, [isTechnicalMode]);

  const handlePrinterChange = (printerName: string) => {
    updateSettings({ ...settings, printerName });
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    const success = await unlockTechnicalMode(password);
    if (!success) {
      setError('Senha técnica incorreta.');
    }
    setIsLoading(false);
  };

  const initializeSystem = async () => {
    setIsLoading(true);
    try {
      await setDoc(doc(db, 'system_config', 'main'), {
        technicalPassword: 'admin123',
        companyName: 'Empresa Teste',
        active: true
      });
      alert('Sistema inicializado! Senha técnica definida como: admin123');
    } catch (err) {
      console.error(err);
      alert('Erro ao inicializar. Verifique as permissões.');
    }
    setIsLoading(false);
  };

  if (!isTechnicalMode) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-8 rounded-3xl shadow-2xl border border-red-100 max-w-md w-full text-center"
        >
          <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6 text-red-600">
            <ShieldAlert size={40} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Acesso Restrito</h1>
          <p className="text-gray-500 mb-8 font-medium">Esta área é destinada exclusivamente para manutenção técnica do sistema.</p>

          <form onSubmit={handleUnlock} className="space-y-4">
            <div className="relative">
              <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="password"
                placeholder="Senha de Contrato"
                className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:outline-none font-mono"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && (
              <p className="text-red-600 text-sm font-bold animate-shake">{error}</p>
            )}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-red-600 text-white rounded-xl font-bold shadow-lg hover:bg-red-700 active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <Lock size={18} />
              {isLoading ? 'Verificando...' : 'Liberar Acesso'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-100">
            <button 
              onClick={initializeSystem}
              className="text-xs text-blue-600 hover:underline font-medium"
            >
              Primeiro acesso? Clique para inicializar senha de teste
            </button>
          </div>
          
          <p className="mt-8 text-xs text-gray-400 leading-relaxed">
            O acesso não autorizado a esta área pode comprometer a integridade dos dados e o contrato de serviço.
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-red-600 mb-1">
            <ShieldAlert size={20} />
            <span className="text-xs font-bold uppercase tracking-widest">Painel Técnico Liberado</span>
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tighter">Gestão de Sistema</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 space-y-6">
            <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest flex items-center gap-2">
              <Printer size={18} className="text-red-600" /> Configuração de Impressora Térmica
            </h3>
            
            {isElectron ? (
              <div className="space-y-4">
                <p className="text-xs text-gray-400 font-medium leading-relaxed">
                  Selecione a impressora de cupom conectada a este terminal para habilitar a impressão automática (silenciosa).
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {printers.length > 0 ? (
                    printers.map((p) => (
                      <button
                        key={p.name}
                        onClick={() => handlePrinterChange(p.name)}
                        className={`w-full flex items-center justify-between p-4 rounded-2xl border-2 transition-all ${
                          settings.printerName === p.name 
                          ? 'border-red-600 bg-red-50 text-red-900' 
                          : 'border-gray-50 bg-gray-50 text-gray-600 hover:border-gray-200'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Printer size={20} />
                          <div className="text-left">
                            <p className="text-xs font-black uppercase tracking-tight">{p.name}</p>
                            <p className="text-[10px] opacity-60">Status: {p.status || 'Disponível'}</p>
                          </div>
                        </div>
                        {settings.printerName === p.name && (
                          <CheckCircle2 size={20} className="text-red-600" />
                        )}
                      </button>
                    ))
                  ) : (
                    <div className="p-8 text-center bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                      <p className="text-xs font-bold text-gray-400">Nenhuma impressora encontrada no sistema.</p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-8 bg-amber-50 text-amber-700 rounded-2xl border border-amber-100 text-center">
                <p className="text-xs font-bold uppercase tracking-widest">Recurso disponível apenas no Aplicativo Desktop</p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 space-y-6">
            <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest flex items-center gap-2">
              Opções de Manutenção
            </h3>
            <div className="space-y-3">
              <button 
                onClick={initializeSystem}
                className="w-full py-4 px-6 bg-gray-50 text-gray-900 rounded-2xl font-black uppercase tracking-widest text-[10px] border-2 border-gray-50 hover:border-red-100 hover:bg-red-50 transition-all flex items-center justify-between"
              >
                <span>Reiniciar Senha Técnica</span>
                <Key size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <motion.button 
          whileHover={{ y: -5 }}
          onClick={() => navigate('/pdv')}
          className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-all text-left group"
        >
          <div className="w-12 h-12 rounded-2xl bg-purple-600 text-white flex items-center justify-center mb-4 shadow-lg shadow-purple-100">
            <Printer size={24} />
          </div>
          <h3 className="font-black text-gray-900 uppercase tracking-tighter">Frente de Caixa</h3>
          <p className="text-sm text-gray-500 font-medium">Ir para terminal de vendas</p>
          <div className="mt-4 pt-4 border-t border-gray-50 flex items-center text-[10px] font-black text-purple-600 gap-1 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
            Acessar PDV <ChevronRight size={12} />
          </div>
        </motion.button>

        <motion.button 
          whileHover={{ y: -5 }}
          onClick={() => navigate('/support-area')}
          className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-all text-left group"
        >
          <div className="w-12 h-12 rounded-2xl bg-red-600 text-white flex items-center justify-center mb-4 shadow-lg shadow-red-100">
            <Lock size={24} />
          </div>
          <h3 className="font-black text-gray-900 uppercase tracking-tighter">Support Command Center</h3>
          <p className="text-sm text-gray-500 font-medium">Acesso restrito para técnicos VendaMais</p>
          <div className="mt-4 pt-4 border-t border-gray-50 flex items-center text-[10px] font-black text-red-600 gap-1 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
            Entrar no Painel <ChevronRight size={12} />
          </div>
        </motion.button>

        <motion.button 
          whileHover={{ y: -5 }}
          onClick={() => navigate('/configuracoes')}
          className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-all text-left group"
        >
          <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mb-4 shadow-lg shadow-emerald-100">
            <Database size={24} />
          </div>
          <h3 className="font-black text-gray-900 uppercase tracking-tighter">Bancos de Dados</h3>
          <p className="text-sm text-gray-500 font-medium">Manutenção e Backups</p>
          <div className="mt-4 pt-4 border-t border-gray-50 flex items-center text-[10px] font-black text-emerald-600 gap-1 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
            Ferramentas <ChevronRight size={12} />
          </div>
        </motion.button>
      </div>

      <div className="bg-amber-50 border border-amber-200 p-6 rounded-2xl flex items-start gap-4">
        <div className="p-3 bg-amber-100 text-amber-700 rounded-xl">
          <Settings size={24} />
        </div>
        <div>
          <h4 className="font-bold text-amber-900 mb-1">Nota de Segurança</h4>
          <p className="text-sm text-amber-800 leading-relaxed">
            As alterações realizadas neste painel impactam todas as instâncias do sistema no cliente corrente. 
            Certifique-se de que o contrato esteja ativo e que as alterações foram solicitadas formalmente.
          </p>
        </div>
      </div>
    </div>
  );
}
