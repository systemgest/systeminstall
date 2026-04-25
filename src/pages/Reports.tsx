import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { Sale } from '../types';
import { format, startOfDay, endOfDay, subDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Calendar, DollarSign, ShoppingBag, TrendingUp } from 'lucide-react';

export default function Reports() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'today' | '7days' | '30days'>('today');

  const fetchSales = async () => {
    setLoading(true);
    let start: Date;
    if (timeRange === 'today') start = startOfDay(new Date());
    else if (timeRange === '7days') start = startOfDay(subDays(new Date(), 7));
    else start = startOfDay(subDays(new Date(), 30));

    const q = query(
      collection(db, 'sales'),
      where('timestamp', '>=', start.getTime()),
      orderBy('timestamp', 'desc')
    );

    const snap = await getDocs(q);
    const data: Sale[] = [];
    snap.forEach(doc => data.push(doc.data() as Sale));
    setSales(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchSales();
  }, [timeRange]);

  const totalSold = sales.reduce((acc, s) => acc + s.total, 0);
  const salesCount = sales.length;

  // Aggregate top products
  const productStats: Record<string, { name: string, qty: number, total: number }> = {};
  sales.forEach(sale => {
    sale.items.forEach(item => {
      if (!productStats[item.productId]) {
        productStats[item.productId] = { name: item.name, qty: 0, total: 0 };
      }
      productStats[item.productId].qty += item.quantity;
      productStats[item.productId].total += item.total;
    });
  });

  const topProducts = Object.values(productStats)
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);

  const salesByPayment = [
    { name: 'Dinheiro', value: sales.filter(s => s.paymentMethod === 'dinheiro').reduce((acc, s) => acc + s.total, 0) },
    { name: 'Pix', value: sales.filter(s => s.paymentMethod === 'pix').reduce((acc, s) => acc + s.total, 0) },
    { name: 'Débito', value: sales.filter(s => s.paymentMethod === 'debito').reduce((acc, s) => acc + s.total, 0) },
    { name: 'Crédito', value: sales.filter(s => s.paymentMethod === 'credito').reduce((acc, s) => acc + s.total, 0) },
  ].filter(p => p.value > 0);

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'];

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 uppercase tracking-tighter">Relatórios</h1>
          <p className="text-gray-500">Acompanhe o desempenho do seu negócio.</p>
        </div>
        <div className="inline-flex bg-white p-1 rounded-xl shadow-sm border border-gray-100">
          {[
            { id: 'today', label: 'Hoje' },
            { id: '7days', label: '7 Dias' },
            { id: '30days', label: '30 Dias' },
          ].map((range) => (
            <button
              key={range.id}
              onClick={() => setTimeRange(range.id as any)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                timeRange === range.id ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <DollarSign className="text-green-600 bg-green-50 p-2 rounded-lg" size={40} />
            <p className="text-sm font-medium text-gray-500 uppercase tracking-widest text-[10px]">Total Vendido</p>
          </div>
          <p className="text-3xl font-extrabold text-gray-900 tracking-tighter">R$ {totalSold.toFixed(2)}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <ShoppingBag className="text-blue-600 bg-blue-50 p-2 rounded-lg" size={40} />
            <p className="text-sm font-medium text-gray-500 uppercase tracking-widest text-[10px]">Total Vendas</p>
          </div>
          <p className="text-3xl font-extrabold text-gray-900 tracking-tighter">{salesCount}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Top Products */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold text-gray-900 uppercase tracking-tighter flex items-center gap-2">
              <TrendingUp size={20} className="text-blue-600" /> Produtos Mais Vendidos
            </h3>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topProducts} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  width={150} 
                  tick={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase' }} 
                />
                <Tooltip 
                  cursor={{ fill: '#F9FAFB' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="qty" fill="#3B82F6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Payment Methods */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-900 mb-8 uppercase tracking-tighter flex items-center gap-2">
            <DollarSign size={20} className="text-green-600" /> Vendas por Pagamento
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={salesByPayment}
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {salesByPayment.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-4">
            {salesByPayment.map((item, index) => (
              <div key={item.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                <span className="text-xs font-bold text-gray-600 uppercase tracking-tighter">{item.name}: R$ {item.value.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
