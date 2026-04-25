import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  BarChart3, 
  LogOut,
  ShieldAlert,
  Users,
  Settings,
  Menu,
  X,
  Wifi,
  WifiOff,
  RefreshCw,
  CloudCheck
} from 'lucide-react';
import { useSyncStatus } from '../lib/syncHook';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function Layout({ children }: { children: React.ReactNode }) {
  const { logout, profile } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = React.useState(false);

  const menuGroups = [
    {
      label: 'Frente de Caixa',
      items: [
        { title: 'PDV / Vendas', icon: ShoppingCart, path: '/pdv' },
      ]
    },
    {
      label: 'Retaguarda',
      roles: ['admin'],
      items: [
        { title: 'Dashboard', icon: LayoutDashboard, path: '/' },
        { title: 'Produtos / Estoque', icon: Package, path: '/produtos' },
        { title: 'Relatórios', icon: BarChart3, path: '/relatorios' },
        { title: 'Usuários', icon: Users, path: '/usuarios' },
        { title: 'Configurações', icon: Settings, path: '/configuracoes' },
      ]
    }
  ];

  const techItem = { title: 'Gestão Técnica', icon: ShieldAlert, path: '/tecnico' };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const { status } = useSyncStatus();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden bg-white border-b px-4 py-3 flex items-center justify-between sticky top-0 z-50">
        <h1 className="text-xl font-black tracking-tighter text-blue-600">VendaMais</h1>
        <div className="flex items-center gap-2">
          {status === 'online' && <Wifi size={16} className="text-emerald-500" />}
          {status === 'offline' && <WifiOff size={16} className="text-red-500" />}
          {status === 'syncing' && <RefreshCw size={16} className="text-blue-500 animate-spin" />}
          <button onClick={() => setIsOpen(!isOpen)} className="p-2">
            {isOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Sidebar */}
      <AnimatePresence>
        {(isOpen || (typeof window !== 'undefined' && window.innerWidth >= 768)) && (
          <motion.aside
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            className={cn(
              "fixed inset-y-0 left-0 z-40 w-64 bg-white border-r flex flex-col transition-transform md:translate-x-0 md:static h-screen",
              !isOpen && "hidden md:flex"
            )}
          >
            <div className="p-6">
              <div className="flex items-center gap-3 text-blue-600">
                <ShoppingCart size={32} strokeWidth={2.5} />
                <span className="text-xl font-black tracking-tighter text-gray-900">VendaMais</span>
              </div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mt-1">SISTEMA PDV</p>
            </div>

            <nav className="flex-1 px-4 space-y-6 overflow-y-auto">
              {menuGroups.map((group) => (
                (!group.roles || group.roles.includes(profile?.role || '')) && (
                  <div key={group.label} className="space-y-2">
                    <p className="px-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                      {group.label}
                    </p>
                    <div className="space-y-1">
                      {group.items.map((item) => (
                        <NavLink
                          key={item.path}
                          to={item.path}
                          onClick={() => setIsOpen(false)}
                          className={({ isActive }) => cn(
                            "flex items-center px-4 py-3 text-sm font-bold rounded-xl transition-all",
                            isActive 
                              ? "bg-blue-600 text-white shadow-lg shadow-blue-100 scale-[1.02]" 
                              : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                          )}
                        >
                          <item.icon className="mr-3 h-5 w-5" />
                          {item.title}
                        </NavLink>
                      ))}
                    </div>
                  </div>
                )
              ))}
            </nav>

            <div className="px-4 py-4 mt-auto space-y-4">
              <div className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl border transition-all duration-500",
                status === 'offline' ? "bg-red-50 border-red-100 text-red-700" :
                status === 'syncing' ? "bg-blue-50 border-blue-100 text-blue-700" :
                "bg-emerald-50 border-emerald-100 text-emerald-700"
              )}>
                {status === 'offline' ? <WifiOff size={18} /> : 
                 status === 'syncing' ? <RefreshCw size={18} className="animate-spin" /> : 
                 <Wifi size={18} />}
                <div className="overflow-hidden">
                  <p className="text-[10px] font-black uppercase tracking-widest leading-none">Status</p>
                  <p className="text-xs font-bold capitalize truncate">
                    {status === 'synced' ? 'Sincronizado' : 
                     status === 'syncing' ? 'Sincronizando...' : 
                     status === 'offline' ? 'Modo Offline' : 'Online'}
                  </p>
                </div>
              </div>

              <NavLink
                to={techItem.path}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) => cn(
                  "flex items-center px-4 py-2 text-[10px] font-black rounded-lg transition-colors uppercase tracking-[0.15em]",
                  isActive 
                    ? "bg-red-50 text-red-700" 
                    : "text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                )}
              >
                <techItem.icon className="mr-3 h-4 w-4" />
                {techItem.title}
              </NavLink>
            </div>

            <div className="p-4 border-t bg-gray-50/50">
              <div className="flex items-center mb-4 px-4">
                <div className="h-10 w-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black shadow-md mr-3 shrink-0">
                  {profile?.name.charAt(0).toUpperCase()}
                </div>
                <div className="overflow-hidden">
                  <p className="text-sm font-bold text-gray-900 truncate uppercase tracking-tighter">{profile?.name}</p>
                  <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{profile?.role}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-50 rounded-xl transition-colors"
              >
                <LogOut className="mr-3 h-5 w-5" />
                Sair do Sistema
              </button>
              
              <div className="mt-4 pt-2 border-t border-gray-100 flex justify-center">
                <NavLink 
                  to="/support-area" 
                  className="text-[8px] font-black uppercase tracking-[0.3em] text-gray-200 hover:text-gray-400 transition-colors"
                >
                  Staff Only Area
                </NavLink>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>

      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-30 md:hidden" 
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}
