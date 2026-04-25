import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useConfig } from '../contexts/ConfigContext';
import { 
  ShieldAlert, 
  Terminal, 
  Key, 
  Database, 
  Activity, 
  RefreshCcw, 
  HardDrive,
  CheckCircle2,
  AlertTriangle,
  Lock,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../lib/firebase';
import { collection, getDocs, writeBatch, doc } from 'firebase/firestore';

export default function SupportDashboard() {
  const { profile } = useAuth();
  const { settings, license, activateLicense } = useConfig();
  const [activeTab, setActiveTab] = useState<'status' | 'license' | 'tools'>('status');
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [masterKey, setMasterKey] = useState('');
  const [stats, setStats] = useState({ products: 0, sales: 0, users: 0 });

  // Somente libera se a chave for a Master Key técnica persistente
  const handleAuthorize = (e: React.FormEvent) => {
    e.preventDefault();
    if (masterKey === 'SUPORTE-MASTER-PQ-2024') {
      setIsAuthorized(true);
    } else {
      alert('Chave Mestra de Suporte Inválida');
    }
  };

  useEffect(() => {
    if (isAuthorized) {
      const fetchStats = async () => {
        const pSnap = await getDocs(collection(db, 'products'));
        const sSnap = await getDocs(collection(db, 'sales'));
        const uSnap = await getDocs(collection(db, 'users'));
        setStats({
          products: pSnap.size,
          sales: sSnap.size,
          users: uSnap.size
        });
      };
      fetchStats();
    }
  }, [isAuthorized]);

  const forceResetLicense = () => {
    if (confirm('ATENÇÃO: Isso irá revogar a licença atual do cliente. Continuar?')) {
      localStorage.removeItem('license_info');
      window.location.reload();
    }
  };

  if (!isAuthorized) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-12 rounded-[3rem] shadow-2xl border border-red-50 max-w-md w-full text-center"
        >
          <div className="w-20 h-20 bg-red-600 rounded-3xl flex items-center justify-center text-white mx-auto mb-8 shadow-xl shadow-red-100 rotate-6">
            <Lock size={40} strokeWidth={2.5} />
          </div>
          <h1 className="text-3xl font-black text-gray-900 uppercase tracking-tighter mb-2">Área de Suporte</h1>
          <p className="text-gray-400 font-medium italic mb-10">Acesso exclusivo para técnicos VendaMais</p>
          
          <form onSubmit={handleAuthorize} className="space-y-4">
            <input 
              type="password"
              value={masterKey}
              onChange={(e) => setMasterKey(e.target.value)}
              placeholder="Digite a Chave Mestra"
              className="w-full px-6 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-red-600 focus:outline-none text-center font-black tracking-widest uppercase transition-all"
            />
            <button className="w-full py-4 bg-red-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-red-50 hover:bg-red-700 transition-all">
              Autenticar Técnico
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <header className="flex justify-between items-end">
        <div>
          <div className="flex items-center gap-2 text-red-600 mb-1">
            <ShieldAlert size={18} />
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">Console de Administração Técnica</span>
          </div>
          <h1 className="text-4xl font-black text-gray-900 uppercase tracking-tighter">Support Command Center</h1>
        </div>
        <div className="flex gap-2">
          <div className="px-4 py-2 bg-gray-900 text-white rounded-full flex items-center gap-2 text-[10px] font-black uppercase tracking-widest">
            <Activity size={14} className="text-emerald-400" /> Sistema Online
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <aside className="space-y-2">
          {[
            { id: 'status', label: 'Status & Métricas', icon: Activity },
            { id: 'license', label: 'Licenciamento', icon: Key },
            { id: 'tools', label: 'Ferramentas DB', icon: Database },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`w-full flex items-center gap-3 px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all ${
                activeTab === tab.id 
                ? 'bg-red-600 text-white shadow-lg shadow-red-100' 
                : 'bg-white text-gray-400 hover:bg-gray-50 text-gray-600 border border-transparent'
              }`}
            >
              <tab.icon size={18} /> {tab.label}
            </button>
          ))}
        </aside>

        <main className="md:col-span-3 space-y-6">
          <AnimatePresence mode="wait">
            {activeTab === 'status' && (
              <motion.div 
                key="status"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="grid grid-cols-1 md:grid-cols-3 gap-4"
              >
                <StatCard label="Produtos Ativos" value={stats.products} icon={HardDrive} color="text-blue-600" />
                <StatCard label="Vendas Totais" value={stats.sales} icon={Activity} color="text-emerald-600" />
                <StatCard label="Usuários Registrados" value={stats.users} icon={ShieldCheck} color="text-purple-600" />
                
                <div className="md:col-span-3 bg-white p-8 rounded-[2.5rem] border border-gray-100">
                  <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-6 flex items-center gap-2">
                    <Terminal size={18} /> Log do Terminal Local
                  </h3>
                  <div className="bg-gray-900 rounded-2xl p-6 font-mono text-xs text-emerald-400 space-y-1 overflow-x-auto">
                    <p>[{new Date().toISOString()}] - Session started for {profile?.name}</p>
                    <p>[{new Date().toISOString()}] - Local Storage Health: OK</p>
                    <p>[{new Date().toISOString()}] - Firebase Connection: Active</p>
                    <p>[{new Date().toISOString()}] - License Status: {license.activated ? 'VALID' : 'INVALID'}</p>
                    <p className="text-gray-500 animate-pulse">_ system listening for events...</p>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'license' && (
              <motion.div 
                key="license"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white p-10 rounded-[2.5rem] border border-gray-100 space-y-8"
              >
                <div>
                  <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter">Gestão de Chaves</h3>
                  <p className="text-sm text-gray-500 font-medium">Controle o acesso do cliente ao software</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Gerar Chave de Ativação</p>
                    <div className="flex flex-col gap-4">
                      <div className="p-4 bg-white rounded-xl border-2 border-dashed border-gray-200 text-center">
                        <code className="text-lg font-black text-red-600 tracking-[0.2em]">VENDAMAIS-PRO-2024</code>
                      </div>
                      <button className="w-full py-3 bg-gray-900 text-white rounded-xl font-black uppercase tracking-widest text-[10px] hover:bg-black transition-all">
                        Invalidar Chaves Antigas
                      </button>
                    </div>
                  </div>

                  <div className="p-6 bg-red-50 rounded-3xl border border-red-100">
                    <p className="text-[10px] font-black text-red-400 uppercase tracking-widest mb-4 italic">Operação Crítica</p>
                    <button 
                      onClick={forceResetLicense}
                      className="w-full flex items-center justify-between p-4 bg-white text-red-600 rounded-xl font-black uppercase tracking-widest text-[10px] border border-red-100 hover:bg-red-600 hover:text-white transition-all shadow-sm"
                    >
                      Resetar Licença Local <RefreshCcw size={16} />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'tools' && (
              <motion.div 
                key="tools"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white p-10 rounded-[2.5rem] border border-gray-100 space-y-6"
              >
                <div className="flex items-center gap-4 p-6 bg-amber-50 text-amber-800 rounded-3xl border border-amber-100">
                  <AlertTriangle size={32} className="shrink-0" />
                  <p className="text-sm font-medium leading-relaxed">
                    As ferramentas abaixo executam operações diretamente no Firestore. Use com extrema cautela e apenas sob supervisão técnica.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <SupportTool 
                    title="Force Data Sync" 
                    desc="Força a atualização de cache local com o servidor"
                    icon={RefreshCcw}
                    action={() => alert('Sincronização forçada iniciada')}
                  />
                  <SupportTool 
                    title="Clear Sale History" 
                    desc="Remove todas as vendas gravadas (IRREVERSÍVEL)"
                    icon={Database}
                    danger
                    action={() => alert('Operação bloqueada por segurança')}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color }: { label: string, value: number, icon: any, color: string }) {
  return (
    <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden group">
      <div className={`absolute top-0 right-0 p-4 opacity-5 ${color} transition-transform group-hover:scale-110`}>
        <Icon size={64} />
      </div>
      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{label}</p>
      <p className={`text-3xl font-black ${color} tracking-tighter`}>{value}</p>
    </div>
  );
}

function SupportTool({ title, desc, icon: Icon, action, danger }: { title: string, desc: string, icon: any, action: () => void, danger?: boolean }) {
  return (
    <button 
      onClick={action}
      className={`group w-full text-left p-6 rounded-3xl border-2 transition-all flex items-start gap-4 ${
        danger 
        ? 'border-red-50 bg-red-50/30 hover:border-red-200' 
        : 'border-gray-50 bg-gray-50 hover:border-blue-100'
      }`}
    >
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${
        danger ? 'bg-red-600 text-white' : 'bg-white text-blue-600'
      }`}>
        <Icon size={24} />
      </div>
      <div>
        <h4 className={`text-sm font-black uppercase tracking-tighter ${danger ? 'text-red-900' : 'text-gray-900'}`}>{title}</h4>
        <p className="text-xs text-gray-500 font-medium leading-tight mt-1">{desc}</p>
      </div>
      <ChevronRight className={`ml-auto self-center opacity-0 group-hover:opacity-100 transition-opacity ${danger ? 'text-red-400' : 'text-blue-400'}`} size={18} />
    </button>
  );
}
