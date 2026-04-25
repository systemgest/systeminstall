import React, { useEffect, useState } from 'react';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { Sale, Product } from '../types';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { TrendingUp, Package, ShoppingCart, DollarSign } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalSales: 0,
    salesCount: 0,
    productCount: 0,
  });
  const [recentSales, setRecentSales] = useState<Sale[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      // Basic stats
      const startOfDay = new Date();
      startOfDay.setHours(0,0,0,0);

      const salesQuery = query(
        collection(db, 'sales'),
        where('timestamp', '>=', startOfDay.getTime()),
        orderBy('timestamp', 'desc')
      );
      
      const salesSnap = await getDocs(salesQuery);
      let total = 0;
      const sales: Sale[] = [];
      salesSnap.forEach(doc => {
        const data = doc.data() as Sale;
        total += data.total;
        sales.push(data);
      });

      const productsSnap = await getDocs(collection(db, 'products'));
      
      setStats({
        totalSales: total,
        salesCount: sales.length,
        productCount: productsSnap.size,
      });
      setRecentSales(sales.slice(0, 5));
    };

    fetchData();
  }, []);

  const cards = [
    { title: 'Vendas Hoje', value: `R$ ${stats.totalSales.toFixed(2)}`, icon: DollarSign, color: 'bg-green-500' },
    { title: 'Quantidade de Vendas', value: stats.salesCount, icon: ShoppingCart, color: 'bg-blue-500' },
    { title: 'Total Produtos', value: stats.productCount, icon: Package, color: 'bg-purple-500' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500">Bem-vindo ao seu painel de controle.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((card) => (
          <div key={card.title} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center">
            <div className={`p-4 rounded-xl ${card.color} text-white mr-4`}>
              <card.icon size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">{card.title}</p>
              <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <TrendingUp size={20} className="text-blue-600" />
            Vendas Recentes
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-medium">Hora</th>
                <th className="px-6 py-4 font-medium">Itens</th>
                <th className="px-6 py-4 font-medium">Pagamento</th>
                <th className="px-6 py-4 font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {recentSales.map((sale, i) => (
                <tr key={i} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">{format(sale.timestamp, 'HH:mm', { locale: ptBR })}</td>
                  <td className="px-6 py-4">{sale.items.length} itens</td>
                  <td className="px-6 py-4 capitalize">{sale.paymentMethod}</td>
                  <td className="px-6 py-4 font-bold text-gray-900">R$ {sale.total.toFixed(2)}</td>
                </tr>
              ))}
              {recentSales.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-500 italic">
                    Nenhuma venda registrada hoje.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
