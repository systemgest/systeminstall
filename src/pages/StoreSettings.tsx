import React, { useState } from 'react';
import { useConfig } from '../contexts/ConfigContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, getDocs, writeBatch, doc } from 'firebase/firestore';
import { Store, FileText, Smartphone, MapPin, Hash, Printer as PrinterIcon, Download, Upload, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { StoreSettings } from '../types';

export default function Settings() {
  const { settings, updateSettings, license } = useConfig();
  const [formData, setFormData] = useState<StoreSettings>(settings);
  const [status, setStatus] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(formData);
    setStatus('Configurações salvas com sucesso!');
    setTimeout(() => setStatus(null), 3000);
  };

  const exportData = async () => {
    try {
      const collections = ['products', 'sales', 'categories'];
      const backup: any = { timestamp: Date.now(), data: {} };
      
      for (const col of collections) {
        const snap = await getDocs(collection(db, col));
        backup.data[col] = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      }

      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `backup_vendamais_${new Date().toISOString().slice(0,10)}.json`;
      a.click();
    } catch (error) {
      console.error(error);
      alert('Erro ao exportar backup');
    }
  };

  const importData = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!confirm('Deseja restaurar este backup? Isso pode sobrescrever dados existentes.')) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const backup = JSON.parse(event.target?.result as string);
        const batch = writeBatch(db);

        for (const col in backup.data) {
          backup.data[col].forEach((item: any) => {
            const { id, ...data } = item;
            batch.set(doc(db, col, id), data);
          });
        }

        await batch.commit();
        alert('Backup restaurado com sucesso! Recarregue a página.');
        window.location.reload();
      } catch (error) {
        console.error(error);
        alert('Erro ao importar backup. Verifique o arquivo.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-gray-900 uppercase tracking-tighter">Configuração Comercial</h1>
          <p className="text-gray-500 font-medium italic">Dados da empresa, cupom e licenciamento</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-100">
          <ShieldCheck size={14} />
          {license.activated ? 'Licença Ativa' : 'Modo Demonstração'}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 space-y-8">
            <div className="space-y-6">
              <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest flex items-center gap-2">
                <Store size={18} className="text-blue-600" /> Dados da Loja
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label="Nome da Loja" icon={Store} value={formData.name} onChange={v => setFormData({...formData, name: v})} />
                <Input label="CNPJ / CPF" icon={FileText} value={formData.document} onChange={v => setFormData({...formData, document: v})} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label="Telefone" icon={Smartphone} value={formData.phone} onChange={v => setFormData({...formData, phone: v})} />
                <Input label="Nome do Terminal" icon={Hash} value={formData.terminalName} onChange={v => setFormData({...formData, terminalName: v})} />
              </div>
              <Input label="Endereço Completo" icon={MapPin} value={formData.address} onChange={v => setFormData({...formData, address: v})} />
            </div>

            <div className="pt-8 border-t space-y-6">
              <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest flex items-center gap-2">
                <PrinterIcon size={18} className="text-blue-600" /> Configuração do Cupom
              </h3>
              <Input label="Cabeçalho do Cupom" icon={FileText} value={formData.receiptHeader} onChange={v => setFormData({...formData, receiptHeader: v})} />
              <Input label="Rodapé do Cupom" icon={FileText} value={formData.receiptFooter} onChange={v => setFormData({...formData, receiptFooter: v})} />
            </div>

            <button 
              type="submit"
              className="w-full py-4 bg-gray-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-black transition-all shadow-xl"
            >
              Salvar Alterações
            </button>
          </form>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 space-y-6">
            <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest flex items-center gap-2">
              Manutenção de Dados
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Exporte seus dados regularmente para evitar perdas em caso de falha de hardware local.
            </p>
            <div className="flex flex-col gap-3">
              <button 
                onClick={exportData}
                className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-blue-50 text-blue-700 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-blue-100 transition-all border border-blue-100"
              >
                <Download size={16} /> Exportar Backup
              </button>
              
              <label className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-amber-50 text-amber-700 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-amber-100 transition-all border border-amber-100 cursor-pointer">
                <Upload size={16} /> Restaurar Backup
                <input type="file" onChange={importData} className="hidden" accept=".json" />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Input({ label, icon: Icon, value, onChange }: { label: string, icon: any, value: string, onChange: (v: string) => void }) {
  return (
    <div className="space-y-1">
      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">{label}</label>
      <div className="relative">
        <Icon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
        <input 
          type="text" 
          value={value} 
          onChange={e => onChange(e.target.value)}
          className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-blue-600 focus:outline-none font-bold text-gray-900 placeholder:text-gray-300 transition-all"
        />
      </div>
    </div>
  );
}
