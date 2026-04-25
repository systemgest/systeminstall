import React, { useState, useEffect, useRef, useMemo } from 'react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, onSnapshot, addDoc, doc, updateDoc, increment, setDoc, query, where, getDocs } from 'firebase/firestore';
import { Product, SaleItem, Sale } from '../types';
import { Search, ShoppingCart, Trash2, Plus, Minus, CreditCard, Banknote, QrCode, CheckCircle2, AlertCircle, Printer, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReceiptPreview from '../components/ReceiptPreview';
import { useAuth } from '../contexts/AuthContext';
import { useConfig } from '../contexts/ConfigContext';
import Fuse from 'fuse.js';

export default function POS() {
  const { user, profile } = useAuth();
  const { settings } = useConfig();
  const [searchTerm, setSearchTerm] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [discount, setDiscount] = useState(0);
  const [isFinishing, setIsFinishing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<Sale['paymentMethod']>('dinheiro');
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSale, setLastSale] = useState<{ total: number; items: SaleItem[] } | null>(null);
  const [showReceipt, setShowReceipt] = useState(false);
  
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Subscribe to products for real-time stock and search cache
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'products'), (snapshot) => {
      const items: Product[] = [];
      snapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() } as Product);
      });
      setProducts(items);
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'products');
    });

    return () => unsubscribe();
  }, []);

  // Initialize Fuse instance
  const fuse = useMemo(() => {
    return new Fuse(products, {
      keys: ['name', 'barcode', 'category'],
      threshold: 0.3,
      distance: 100,
      minMatchCharLength: 2,
    });
  }, [products]);

  // Handle fuzzy search logic
  useEffect(() => {
    if (searchTerm.length >= 2) {
      // Check for exact barcode first (high priority for scanners)
      const exactMatch = products.find(p => p.barcode === searchTerm);
      if (exactMatch) {
        setSearchResults([exactMatch]);
      } else {
        const results = fuse.search(searchTerm).map(r => r.item);
        setSearchResults(results.slice(0, 10)); // Top 10 results
      }
    } else {
      setSearchResults([]);
    }
  }, [searchTerm, fuse, products]);

  const addToCart = (product: Product) => {
    const existing = cart.find(item => item.productId === product.id);
    if (existing) {
      updateQuantity(product.id!, existing.quantity + 1);
    } else {
      setCart([...cart, {
        productId: product.id!,
        name: product.name,
        quantity: 1,
        salePrice: product.salePrice,
        total: product.salePrice
      }]);
    }
    setSearchTerm('');
    setSearchResults([]);
    searchInputRef.current?.focus();
  };

  const updateQuantity = (productId: string, qty: number) => {
    if (qty < 1) return;
    setCart(cart.map(item => 
      item.productId === productId 
        ? { ...item, quantity: qty, total: item.salePrice * qty }
        : item
    ));
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.productId !== productId));
  };

  const subtotal = cart.reduce((acc, item) => acc + item.total, 0);
  const total = Math.max(0, subtotal - discount);

  const finalizeSale = async () => {
    if (!user || cart.length === 0) return;
    
    setIsFinishing(true);
    setError(null);

    const saleId = `sale_${user.uid}_${Date.now()}`;

    try {
      // Offline-friendly approach:
      // 1. Create sale doc with unique client-side ID
      const saleData: Sale = {
        items: cart,
        subtotal,
        discount,
        total,
        paymentMethod,
        timestamp: Date.now(),
        userId: user.uid
      };

      const saleRef = doc(db, 'sales', saleId);
      
      // We use setDoc which works offline
      await setDoc(saleRef, saleData);

      // 2. Optimistically decrement stock using increment()
      // Note: increment() is supported by the Firestore offline cache
      const stockPromises = cart.map(item => 
        updateDoc(doc(db, 'products', item.productId), {
          currentStock: increment(-item.quantity),
          updatedAt: Date.now()
        })
      );

      await Promise.all(stockPromises);

      setLastSale({ total, items: [...cart] });
      setIsSuccess(true);
      setCart([]);
      setDiscount(0);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Erro ao finalizar venda');
    } finally {
      setIsFinishing(false);
    }
  };

  const [isClosingCash, setIsClosingCash] = useState(false);
  const [cashSummary, setCashSummary] = useState<{ count: number, total: number } | null>(null);

  const handleCloseCash = async () => {
    if (!user) return;
    setIsClosingCash(true);
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const q = query(
        collection(db, 'sales'),
        where('userId', '==', user.uid),
        where('timestamp', '>=', today.getTime())
      );
      
      const snap = await getDocs(q);
      let total = 0;
      snap.forEach(doc => total += (doc.data() as Sale).total);
      
      setCashSummary({ count: snap.size, total });
    } catch (err) {
      console.error(err);
    }
  };

  const handlePrint = () => {
    const isElectron = /electron/i.test(navigator.userAgent);
    
    if (isElectron && settings.printerName && (window as any).ipcRenderer) {
      // Use silent print to specific printer
      (window as any).ipcRenderer.send('print-silent', { printerName: settings.printerName });
    } else {
      // Fallback to standard dialog
      window.print();
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-120px)]">
      {/* Search and Cart Section */}
      <div className="flex-1 flex flex-col gap-4 min-h-0">
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div className="relative flex-1 max-w-2xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Digite o nome ou código de barras..."
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            
            {/* Search Results Dropdown */}
            <AnimatePresence>
              {searchResults.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute left-0 right-0 top-full mt-2 bg-white rounded-xl shadow-2xl border border-gray-100 z-50 max-h-60 overflow-y-auto"
                >
                  {searchResults.map((product) => (
                    <button
                      key={product.id}
                      onClick={() => addToCart(product)}
                      className="w-full text-left p-4 hover:bg-gray-50 flex justify-between items-center border-b last:border-0 border-gray-50 transition-colors"
                    >
                      <div>
                        <p className="font-bold text-gray-900 uppercase tracking-tight">{product.name}</p>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Estoque: {product.currentStock} • R$ {product.salePrice.toFixed(2)}</p>
                      </div>
                      <Plus size={20} className="text-blue-600" />
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button 
            onClick={handleCloseCash}
            className="ml-4 flex items-center gap-2 px-4 py-3 bg-amber-50 text-amber-700 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-amber-100 transition-colors"
          >
            <Banknote size={16} />
            Fechar Caixa
          </button>
        </div>

        <div className="bg-white flex-1 rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col min-h-0">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-blue-50/50">
            <h2 className="font-bold flex items-center gap-2 text-blue-700">
              <ShoppingCart size={20} /> Carrinho
            </h2>
            <span className="text-xs font-semibold text-blue-600 uppercase tracking-widest">{cart.length} itens</span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {cart.map((item) => (
              <div key={item.productId} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100">
                <div className="flex-1 min-w-0 mr-4">
                  <p className="font-semibold text-gray-900 truncate uppercase tracking-tighter">{item.name}</p>
                  <p className="text-xs text-gray-500">R$ {item.salePrice.toFixed(2)} cada</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center bg-white rounded-lg border border-gray-200">
                    <button 
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      className="p-1 hover:text-blue-600"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="w-8 text-center font-bold text-sm">{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      className="p-1 hover:text-blue-600"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                  <p className="w-20 text-right font-bold text-gray-900">R$ {item.total.toFixed(2)}</p>
                  <button 
                    onClick={() => removeFromCart(item.productId)}
                    className="p-2 text-red-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
            {cart.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-2 opacity-50">
                <ShoppingCart size={48} />
                <p className="text-sm font-medium">Carrinho vazio</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Checkout Summary Section */}
      <div className="w-full lg:w-96 flex flex-col gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-6">
          <h2 className="text-xl font-bold text-gray-900">Resumo</h2>
          
          <div className="space-y-3">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>R$ {subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center gap-4">
              <span className="text-gray-600">Desconto</span>
              <div className="relative w-32">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-gray-400 font-bold uppercase tracking-wider">R$</span>
                <input
                  type="number"
                  step="0.01"
                  className="w-full pl-8 pr-2 py-1 bg-gray-50 border rounded-lg text-right text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  value={discount}
                  onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                />
              </div>
            </div>
            <div className="pt-4 border-t border-gray-100 flex justify-between items-center">
              <span className="text-lg font-bold text-gray-900">Total</span>
              <span className="text-3xl font-extrabold text-blue-600 tracking-tighter">R$ {total.toFixed(2)}</span>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Forma de Pagamento</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'dinheiro', icon: Banknote, label: 'Dinheiro' },
                { id: 'pix', icon: QrCode, label: 'Pix' },
                { id: 'debito', icon: CreditCard, label: 'Débito' },
                { id: 'credito', icon: CreditCard, label: 'Crédito' },
              ].map((method) => (
                <button
                  key={method.id}
                  onClick={() => setPaymentMethod(method.id as Sale['paymentMethod'])}
                  className={cn(
                    "flex flex-col items-center justify-center p-3 rounded-xl border transition-all gap-1",
                    paymentMethod === method.id 
                      ? "bg-blue-600 border-blue-600 text-white shadow-lg scale-105" 
                      : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
                  )}
                >
                  <method.icon size={20} />
                  <span className="text-[10px] font-bold uppercase tracking-wider">{method.label}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            disabled={cart.length === 0 || isFinishing}
            onClick={finalizeSale}
            className={cn(
              "w-full py-4 rounded-xl font-bold transition-all shadow-xl",
              cart.length === 0 || isFinishing
                ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                : "bg-blue-600 text-white hover:bg-blue-700 active:scale-95"
            )}
          >
            {isFinishing ? 'Processando...' : 'Finalizar Venda'}
          </button>

          {error && (
            <div className="p-3 bg-red-50 text-red-600 rounded-lg flex items-center gap-2 text-sm border border-red-100 italic">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

      {/* Success / Receipt Modal Overlay */}
      <AnimatePresence>
        {isSuccess && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-[2.5rem] p-8 max-w-lg w-full shadow-2xl my-8"
            >
              {!showReceipt ? (
                <div className="text-center space-y-6">
                  <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 size={48} className="text-green-600" />
                  </div>
                  <div>
                    <h2 className="text-3xl font-black text-gray-900 uppercase tracking-tighter">Venda Concluída!</h2>
                    <p className="text-gray-500 font-medium">O que deseja fazer agora?</p>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-3">
                    <button 
                      onClick={() => setShowReceipt(true)}
                      className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
                    >
                      <Printer size={18} /> Ver / Imprimir Cupom
                    </button>
                    <button 
                      onClick={() => { setIsSuccess(false); setLastSale(null); }}
                      className="w-full py-4 bg-gray-100 text-gray-900 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 hover:bg-gray-200 transition-all"
                    >
                      Não Imprimir (Nova Venda) <ChevronRight size={18} />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="flex justify-between items-center bg-gray-50 p-4 rounded-2xl">
                    <h3 className="font-black text-gray-900 uppercase tracking-tighter">Prévisualização do Cupom</h3>
                    <div className="flex gap-2">
                      <button 
                        onClick={handlePrint} 
                        className="p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 shadow-md transition-all active:scale-95"
                        title="Imprimir Agora"
                      >
                        <Printer size={20}/>
                      </button>
                      <button 
                        onClick={() => setShowReceipt(false)} 
                        className="p-3 bg-gray-200 text-gray-600 rounded-xl hover:bg-gray-300 transition-all"
                        title="Voltar"
                      >
                        <ChevronRight size={20} className="rotate-180" />
                      </button>
                    </div>
                  </div>

                  <div className="max-h-[60vh] overflow-y-auto rounded-xl p-2 bg-gray-100">
                    {lastSale && (
                      <ReceiptPreview 
                        store={settings}
                        items={lastSale.items}
                        total={lastSale.total}
                        paymentMethod={paymentMethod}
                        operator={profile?.name}
                      />
                    )}
                  </div>

                  <button 
                    onClick={() => { setIsSuccess(false); setShowReceipt(false); setLastSale(null); }}
                    className="w-full py-4 bg-gray-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-black transition-all shadow-xl"
                  >
                    Concluído (Nova Venda)
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
        </div>
      </div>
      {/* Cash Summary Modal */}
      <AnimatePresence>
        {cashSummary && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCashSummary(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl p-8 text-center"
            >
              <div className="w-20 h-20 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <Banknote size={40} />
              </div>
              <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tighter mb-1">Resumo do Turno</h3>
              <p className="text-gray-500 text-sm mb-8 font-medium italic">Confira seu fechamento de caixa</p>

              <div className="space-y-4 mb-8">
                <div className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Total Vendido</span>
                  <span className="text-2xl font-black text-blue-600 tracking-tighter font-mono">R$ {cashSummary.total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Qtd. Vendas</span>
                  <span className="text-xl font-black text-gray-900 tracking-tighter font-mono">{cashSummary.count}</span>
                </div>
              </div>

              <button
                onClick={() => setCashSummary(null)}
                className="w-full py-4 bg-gray-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-black transition-all shadow-xl"
              >
                Continuar Operando
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
