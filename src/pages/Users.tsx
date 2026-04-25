import React, { useState, useEffect } from 'react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, getDocs, updateDoc, doc, query, orderBy } from 'firebase/firestore';
import { UserProfile } from '../types';
import { Users, Shield, User as UserIcon, Check, X, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

export default function UserManagement() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      const q = query(collection(db, 'users'), orderBy('name', 'asc'));
      const snap = await getDocs(q);
      const items: UserProfile[] = [];
      snap.forEach((doc) => {
        const data = doc.data();
        items.push({ id: doc.id, ...data } as any as UserProfile);
      });
      setUsers(items);
      setLoading(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'users');
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const toggleRole = async (userId: string, currentRole: 'admin' | 'operator') => {
    const newRole = currentRole === 'admin' ? 'operator' : 'admin';
    try {
      await updateDoc(doc(db, 'users', userId), {
        role: newRole
      });
      fetchUsers();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'users');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-gray-900 uppercase tracking-tighter">Gestão de Usuários</h1>
        <p className="text-gray-500">Controle quem acessa a Retaguarda e a Frente de Caixa.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-[10px] uppercase tracking-[0.2em] font-black">
                <th className="px-6 py-4">Usuário</th>
                <th className="px-6 py-4 text-center">Cargo Atual</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                        {u.name[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 uppercase tracking-tight">{u.name}</p>
                        <p className="text-xs text-gray-400">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                      u.role === 'admin' ? 'bg-purple-50 text-purple-700' : 'bg-blue-50 text-blue-700'
                    }`}>
                      {u.role === 'admin' ? <Shield size={10} /> : <UserIcon size={10} />}
                      {u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => toggleRole(u.id, u.role)}
                      className="text-xs font-bold text-blue-600 hover:underline uppercase tracking-tighter"
                    >
                      Alterar para {u.role === 'admin' ? 'Operador' : 'Administrador'}
                    </button>
                  </td>
                </tr>
              ))}
              {loading && (
                <tr>
                  <td colSpan={3} className="px-6 py-12 text-center text-gray-500 animate-pulse">Carregando usuários...</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-100 p-6 rounded-2xl flex items-start gap-4">
        <AlertCircle className="text-blue-600 shrink-0" size={24} />
        <div>
          <h4 className="font-bold text-blue-900 mb-1">Atenção às permissões</h4>
          <p className="text-sm text-blue-800 leading-relaxed">
            Administradores têm acesso total à Retaguarda, podendo ver faturamento, excluir produtos e alterar outros usuários. 
            Operadores têm acesso apenas à Frente de Caixa.
          </p>
        </div>
      </div>
    </div>
  );
}
