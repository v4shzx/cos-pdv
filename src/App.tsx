import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Users,
  ClipboardList,
  DollarSign,
  Bell,
  User,
  Plus,
  ChevronLeft,
  Loader2,
  Edit2,
  Search
} from "lucide-react";

const API_URL = typeof window !== 'undefined' ? `${window.location.protocol}//${window.location.hostname}:3001/api` : 'http://localhost:3001/api';
const API = API_URL;

type ActiveSection = "dashboard" | "ventas" | "inventario" | "empleados" | "pedidos" | "finanzas";

interface Product  { id: number; nombre: string; categoria: string; stock: number; minimo: number; precio: number; estado: string; image: string; }
interface Employee { id: number; nombre: string; cargo: string; turno: string; salario: string; estado: string; }
interface Pedido   { id: string; cliente: string; fecha: string; entrega: string; productos: string; total: string; estado: string; }
interface Finanza  { id: number; concepto: string; monto: number; tipo: "ingreso" | "gasto"; fecha: string; }

// ─── Hook genérico para fetch ─────────────────────────────────────────────────
function useApi<T>(endpoint: string) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = () => {
    setLoading(true);
    fetch(`${API}${endpoint}`)
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { reload(); }, [endpoint]);

  return { data, setData, loading, reload };
}

// ─── Spinner ─────────────────────────────────────────────────────────────────
function Spinner() {
  return (
    <div className="flex items-center justify-center py-16">
      <Loader2 size={32} className="animate-spin text-pink-500" />
      <span className="ml-2 text-gray-500">Cargando desde la base de datos...</span>
    </div>
  );
}

// ─── App ─────────────────────────────────────────────────────────────────────
function App() {
  const [activeSection, setActiveSection] = useState<ActiveSection>("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const { data: products, setData: setProducts, loading: loadingP } = useApi<Product>("/products");
  const { data: employees, setData: setEmployees, loading: loadingE } = useApi<Employee>("/employees");
  const { data: pedidos, setData: setPedidos, loading: loadingPed } = useApi<Pedido>("/pedidos");
  const { data: finanzas, setData: setFinanzas, loading: loadingF } = useApi<Finanza>("/finanzas");

  const lowStock = products.filter(p => p.stock <= p.minimo);

  const sidebarItems = [
    { id: "dashboard",  label: "Dashboard",  icon: LayoutDashboard },
    { id: "ventas",     label: "Ventas",      icon: ShoppingCart    },
    { id: "inventario", label: "Inventario",  icon: Package         },
    { id: "empleados",  label: "Empleados",   icon: Users           },
    { id: "pedidos",    label: "Pedidos",     icon: ClipboardList   },
    { id: "finanzas",   label: "Finanzas",    icon: DollarSign      },
  ];

  return (
    <div className="h-screen bg-[#fafafa] flex overflow-hidden font-sans">
      {/* Sidebar Minimalista (Glassmorphism) */}
      <aside className={`glass-sidebar transition-all duration-500 flex flex-col z-40 ${isSidebarOpen ? "w-64" : "w-20"}`}>
        <div className={`flex items-center h-24 ${isSidebarOpen ? "px-8 justify-start" : "justify-center px-0"}`}>
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-rose-500 rounded-2xl flex items-center justify-center premium-shadow shrink-0 transition-transform hover:scale-105">
              <span className="text-white text-xl">🧁</span>
            </div>
            {isSidebarOpen && (
              <div className="overflow-hidden animate-in fade-in slide-in-from-left-2 duration-300">
                <h1 className="text-lg font-bold tracking-tight text-gray-900 leading-none">SMART POS</h1>
                <p className="text-[10px] uppercase tracking-widest font-bold text-rose-400 mt-1">Cakes & Co</p>
              </div>
            )}
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          {sidebarItems.map(item => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id as ActiveSection)}
                className={`w-full flex items-center h-12 rounded-2xl transition-all duration-300 relative group ${
                  isActive 
                  ? "bg-rose-500 text-white premium-shadow" 
                  : "text-gray-400 hover:text-rose-500 hover:bg-rose-50/50"
                } ${isSidebarOpen ? "px-4 space-x-4" : "justify-center"}`}
              >
                <Icon size={20} strokeWidth={isActive ? 2.5 : 2} className="shrink-0" />
                {isSidebarOpen && <span className={`font-medium text-sm transition-opacity duration-300`}>{item.label}</span>}
                {!isSidebarOpen && !isActive && (
                  <div className="absolute left-16 bg-gray-900 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity">
                    {item.label}
                  </div>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-rose-100/30">
          <div className={`mb-4 flex items-center ${isSidebarOpen ? "px-4 space-x-3" : "justify-center"}`}>
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            {isSidebarOpen && <span className="text-[10px] font-bold text-gray-400 tracking-wider">ONLINE</span>}
          </div>
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className={`w-full flex items-center h-12 rounded-2xl text-gray-400 hover:text-rose-500 hover:bg-rose-50/50 transition-all ${isSidebarOpen ? "px-4 space-x-4" : "justify-center"}`}
          >
            <ChevronLeft size={20} className={`transition-transform duration-500 ${!isSidebarOpen ? "rotate-180" : ""}`} />
            {isSidebarOpen && <span className="font-medium text-sm">Cerrar</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden bg-rose-50/20">
        <header className="h-24 flex items-center justify-between px-10 z-30">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight capitalize">{activeSection}</h2>
            <div className="h-1 w-8 bg-rose-500 rounded-full mt-2"></div>
          </div>

          <div className="flex items-center space-x-6">
            <div className="relative group">
              <button 
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)} 
                className="p-3 text-gray-400 hover:text-rose-500 transition-colors relative"
              >
                <Bell size={22} strokeWidth={1.5} />
                {lowStock.length > 0 && (
                  <span className="absolute top-2 right-2 h-2.5 w-2.5 bg-rose-500 rounded-full border-2 border-white ring-2 ring-rose-500/20"></span>
                )}
              </button>
              {isNotificationsOpen && (
                <div className="absolute right-0 mt-4 w-80 glass-card rounded-3xl p-6 z-50 animate-in fade-in zoom-in-95 duration-200 premium-shadow">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-gray-900">Notificaciones</h3>
                    <span className="text-[10px] font-bold bg-rose-100 text-rose-600 px-2 py-1 rounded-full">{lowStock.length} ALERTAS</span>
                  </div>
                  <div className="space-y-4 max-h-64 overflow-y-auto pr-2">
                    {lowStock.map(p => (
                      <div key={p.id} className="flex flex-col space-y-1">
                        <div className="flex justify-between items-center text-sm font-medium">
                          <span className="text-gray-800">{p.nombre}</span>
                          <span className="text-rose-500 font-bold">{p.stock}</span>
                        </div>
                        <div className="w-full bg-gray-100 h-1 rounded-full overflow-hidden">
                          <div className="bg-rose-400 h-full" style={{ width: `${(p.stock / p.minimo) * 100}%` }}></div>
                        </div>
                      </div>
                    ))}
                    {lowStock.length === 0 && <p className="text-center text-gray-400 text-sm py-4">Sin alertas pendientes</p>}
                  </div>
                </div>
              )}
            </div>
            <div className="flex items-center space-x-4 pl-6 border-l border-rose-100/50">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-gray-900 leading-none">Alex Admin</p>
                <p className="text-[10px] font-medium text-rose-400 mt-1 uppercase tracking-wider">Cajero General</p>
              </div>
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center premium-shadow border border-rose-50 transition-transform hover:rotate-3">
                <User size={20} className="text-rose-500" />
              </div>
            </div>
          </div>
        </header>

        <section className="flex-1 p-10 overflow-y-auto scroll-smooth custom-scrollbar">
          <div className="max-w-7xl mx-auto">
            {activeSection === "dashboard"  && <DashboardContent  products={products} employees={employees} pedidos={pedidos} finanzas={finanzas} />}
            {activeSection === "ventas"     && <VentasContent     products={products} setProducts={setProducts} setFinanzas={setFinanzas} />}
            {activeSection === "inventario" && <InventarioContent products={products} setProducts={setProducts} loading={loadingP} />}
            {activeSection === "empleados"  && <EmpleadosContent  employees={employees} setEmployees={setEmployees} loading={loadingE} />}
            {activeSection === "pedidos"    && <PedidosContent    pedidos={pedidos} setPedidos={setPedidos} loading={loadingPed} />}
            {activeSection === "finanzas"   && <FinanzasContent   finanzas={finanzas} setFinanzas={setFinanzas} loading={loadingF} />}
          </div>
        </section>
      </main>
    </div>
  );
}

// ─── PieChart (SVG puro, sin librerías) ──────────────────────────────────────
function PieChart({ ingresos, gastos, balance }: { ingresos: number; gastos: number; balance: number }) {
  const total = ingresos + gastos;
  const r = 65;
  const cx = 80;
  const cy = 80;
  const circumference = 2 * Math.PI * r;

  const ingFrac = total > 0 ? ingresos / total : 0.5;
  const ingDash = `${(ingFrac * circumference).toFixed(2)} ${circumference.toFixed(2)}`;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-48 h-48 flex items-center justify-center">
        <svg width="160" height="160" viewBox="0 0 160 160" className="rotate-[-90deg]">
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="#f1f5f9" strokeWidth="18" />
          <circle
            cx={cx} cy={cy} r={r}
            fill="none"
            stroke="#f43f5e"
            strokeWidth="18"
            strokeDasharray={ingDash}
            strokeDashoffset={0}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Balance</span>
          <span className="text-2xl font-bold text-gray-900 tracking-tighter">${Math.abs(balance).toLocaleString()}</span>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-8 mt-6 w-full">
        <div className="flex flex-col items-center">
          <span className="text-[10px] font-bold text-rose-500 uppercase tracking-widest mb-1">Ingresos</span>
          <span className="text-lg font-bold text-gray-800">${ingresos.toLocaleString()}</span>
        </div>
        <div className="flex flex-col items-center border-l border-gray-100">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Gastos</span>
          <span className="text-lg font-bold text-gray-800">${gastos.toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
function DashboardContent({ products, employees, pedidos, finanzas }: { products: Product[], employees: Employee[], pedidos: Pedido[], finanzas: Finanza[] }) {
  const ingresos = finanzas.filter(f => f.tipo === "ingreso").reduce((s, f) => s + f.monto, 0);
  const gastos   = finanzas.filter(f => f.tipo === "gasto").reduce((s, f) => s + f.monto, 0);
  const balance  = ingresos - gastos;

  const stats = [
    { label: "Ventas Totales", value: `$${ingresos.toLocaleString()}`, color: "bg-rose-500", text: "text-rose-500" },
    { label: "Pedidos", value: pedidos.length.toString(), color: "bg-orange-400", text: "text-orange-400" },
    { label: "Stock Crítico", value: products.filter(p => p.stock <= p.minimo).length.toString(), color: "bg-amber-400", text: "text-amber-400" },
    { label: "Equipo", value: employees.length.toString(), color: "bg-indigo-400", text: "text-indigo-400" },
  ];

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {stats.map((s, i) => (
          <div key={i} className="glass-card rounded-4xl p-8 hover:scale-[1.02] transition-transform">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">{s.label}</p>
            <div className="flex items-end justify-between">
              <h4 className="text-3xl font-bold text-gray-900 tracking-tighter">{s.value}</h4>
              <div className={`w-2 h-2 rounded-full ${s.color} animate-pulse`}></div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 glass-card rounded-4xl p-10 flex flex-col items-center justify-center">
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-10 w-full text-center">Estado Financiero</h3>
          <PieChart ingresos={ingresos} gastos={gastos} balance={balance} />
        </div>
        
        <div className="lg:col-span-2 glass-card rounded-4xl p-10">
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest">Inventario Crítico</h3>
            <button className="text-[10px] font-bold text-rose-500 hover:text-rose-600 transition-colors uppercase tracking-widest">Ver todo</button>
          </div>
          <div className="space-y-6">
            {products.filter(p => p.stock <= p.minimo).slice(0, 4).map((p, i) => (
              <div key={i} className="flex items-center justify-between group">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center text-lg group-hover:rotate-6 transition-transform">
                    {p.categoria === 'Cupcakes' ? '🧁' : '📦'}
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 text-sm">{p.nombre}</p>
                    <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">{p.categoria}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-rose-500">{p.stock} uni.</p>
                  <p className="text-[10px] text-gray-300 font-bold uppercase tracking-widest">Mín {p.minimo}</p>
                </div>
              </div>
            ))}
            {products.filter(p => p.stock <= p.minimo).length === 0 && (
              <div className="flex flex-col items-center justify-center py-10 opacity-40">
                <p className="text-3xl mb-2">✨</p>
                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Todo el stock está al día</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Ventas ───────────────────────────────────────────────────────────────────
type CartItem = { id: number; name: string; price: number; quantity: number };

function VentasContent({
  products: allProducts,
  setProducts,
  setFinanzas,
}: {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  setFinanzas: React.Dispatch<React.SetStateAction<Finanza[]>>;
}) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const [showConfirm, setShowConfirm] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"Efectivo" | "Tarjeta" | "Transferencia">("Efectivo");
  const [paying, setPaying] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  const cupcakes = allProducts.filter(p => p.categoria === "Cupcakes").map(p => ({ id: p.id, name: p.nombre, price: p.precio, image: p.image }));

  const addToCart = (product: (typeof cupcakes)[0]) => {
    const qty = quantities[product.id] || 1;
    setCart((prev: CartItem[]) => {
      const existing = prev.find((i: CartItem) => i.id === product.id);
      if (existing) return prev.map((i: CartItem) => i.id === product.id ? { ...i, quantity: i.quantity + qty } : i);
      return [...prev, { id: product.id, name: product.name, price: product.price, quantity: qty }];
    });
    setQuantities((prev: Record<number, number>) => ({ ...prev, [product.id]: 1 }));
  };

  const subtotal = cart.reduce((s: number, i: CartItem) => s + i.price * i.quantity, 0);

  const showToast = (msg: string, type: "success" | "error") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handlePagar = async () => {
    setPaying(true);
    try {
      const res = await fetch(`${API}/ventas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: cart, total: subtotal, paymentMethod }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error al procesar el pago");

      setProducts((prev: Product[]) =>
        prev.map((p: Product) => {
          const updated = data.updatedProducts.find((u: Product) => u.id === p.id);
          return updated ? { ...p, stock: updated.stock, estado: updated.estado } : p;
        })
      );
      setFinanzas((prev: Finanza[]) => [data.finanza, ...prev]);

      setCart([]);
      setShowConfirm(false);
      showToast(`✅ Venta registrada – $${subtotal.toFixed(2)}`, "success");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error desconocido";
      showToast(`❌ ${msg}`, "error");
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-full gap-10 animate-in fade-in zoom-in-95 duration-500">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-10 right-10 z-[100] px-8 py-4 rounded-3xl premium-shadow text-white font-bold transition-all animate-in slide-in-from-right-10 ${
          toast.type === "success" ? "bg-green-500" : "bg-rose-500"
        }`}>
          {toast.msg}
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm flex items-center justify-center z-[100] p-6">
          <div className="glass-card rounded-4xl w-full max-w-md overflow-hidden premium-shadow animate-in zoom-in-95 duration-300">
            <div className="bg-rose-500 p-10 text-white text-center">
              <div className="text-5xl mb-4 drop-shadow-lg">✨</div>
              <h3 className="text-2xl font-bold tracking-tight">Finalizar Compra</h3>
              <p className="text-rose-100 text-xs font-medium uppercase tracking-widest mt-2 opacity-80">Por favor, confirma los detalles</p>
            </div>
            <div className="p-10 space-y-8">
              <div className="space-y-4">
                {cart.map((item: CartItem, i: number) => (
                  <div key={i} className="flex justify-between items-center group">
                    <span className="text-gray-600 text-sm font-medium">{item.name} <span className="text-gray-300">×{item.quantity}</span></span>
                    <span className="font-bold text-gray-900">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
                <div className="pt-6 border-t border-gray-100 flex justify-between items-center">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Total a pagar</span>
                  <span className="text-3xl font-bold text-rose-500 tracking-tighter">${subtotal.toFixed(2)}</span>
                </div>
              </div>

              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Método de pago</p>
                <div className="grid grid-cols-3 gap-3">
                  {(["Efectivo", "Tarjeta", "Transferencia"] as const).map(m => (
                    <button
                      key={m}
                      onClick={() => setPaymentMethod(m)}
                      className={`h-12 rounded-2xl text-[10px] font-bold uppercase tracking-widest transition-all ${
                        paymentMethod === m 
                          ? "bg-rose-500 text-white premium-shadow" 
                          : "bg-gray-50 text-gray-400 hover:bg-rose-50 hover:text-rose-400"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button onClick={() => setShowConfirm(false)} disabled={paying} className="flex-1 h-14 rounded-2xl bg-gray-50 text-gray-400 font-bold text-sm hover:bg-gray-100 transition-colors">Cancelar</button>
                <button onClick={handlePagar} disabled={paying} className="flex-1 h-14 rounded-2xl bg-rose-500 text-white font-bold text-sm premium-shadow hover:bg-rose-600 transition-all">
                  {paying ? "..." : "Confirmar"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Product Grid */}
      <div className="flex-1 space-y-8">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest">Nuestos Cupcakes</h3>
          <div className="flex space-x-2">
            <div className="h-1 w-8 bg-rose-500 rounded-full"></div>
            <div className="h-1 w-2 bg-rose-200 rounded-full"></div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pb-10">
          {cupcakes.map(p => (
            <div key={p.id} className="glass-card rounded-4xl p-6 group hover:scale-[1.02] transition-transform">
              <div className="aspect-square mb-6 overflow-hidden rounded-3xl bg-rose-50 relative">
                <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-2xl premium-shadow">
                  <span className="text-sm font-bold text-rose-500">${p.price.toFixed(2)}</span>
                </div>
              </div>
              <h4 className="font-bold text-gray-800 text-center text-base mb-4">{p.name}</h4>
              <div className="flex items-center space-x-3">
                <div className="flex-1 flex items-center bg-gray-50 rounded-2xl overflow-hidden px-4 h-11 ring-1 ring-gray-100">
                  <input 
                    type="number" min="1" 
                    value={quantities[p.id] || 1} 
                    onChange={(e) => setQuantities({ ...quantities, [p.id]: parseInt(e.target.value) || 1 })} 
                    className="w-full bg-transparent text-center font-bold text-sm outline-none text-gray-600" 
                  />
                </div>
                <button 
                  onClick={() => addToCart(p)} 
                  className="w-12 h-11 bg-rose-500 text-white rounded-2xl flex items-center justify-center premium-shadow hover:bg-rose-600 transition-colors"
                >
                  <Plus size={20} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cart Panel */}
      <div className="w-full lg:w-[400px] shrink-0">
        <div className="glass-card rounded-4xl p-8 sticky top-0 flex flex-col h-[calc(100vh-12rem)]">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest">Resumen</h3>
            <span className="text-[10px] font-bold bg-rose-500 text-white px-2 py-1 rounded-full">{cart.length}</span>
          </div>
          
          <div className="flex-1 overflow-y-auto space-y-6 pr-2 custom-scrollbar">
            {cart.map((item: CartItem, i: number) => (
              <div key={i} className="flex justify-between items-center group animate-in slide-in-from-right-4 duration-300">
                <div className="flex-1 min-w-0 pr-4">
                  <p className="text-sm font-bold text-gray-800 truncate">{item.name}</p>
                  <p className="text-[10px] text-gray-400 font-bold">CANT: {item.quantity} · ${item.price.toFixed(2)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-rose-500">${(item.price * item.quantity).toFixed(2)}</p>
                </div>
              </div>
            ))}
            {cart.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center py-20 opacity-30">
                <div className="text-4xl mb-4">🛒</div>
                <p className="text-[10px] font-bold uppercase tracking-widest">Carrito vacío</p>
              </div>
            )}
          </div>

          <div className="mt-8 pt-8 border-t border-gray-100 space-y-6">
            <div className="flex justify-between items-end">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total Estimado</span>
              <span className="text-4xl font-bold text-gray-900 tracking-tighter">${subtotal.toFixed(2)}</span>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => setCart([])} 
                className="h-14 rounded-2xl bg-gray-50 text-gray-400 font-bold text-xs uppercase tracking-widest hover:bg-rose-50 hover:text-rose-400 transition-all"
              >
                Limpiar
              </button>
              <button
                disabled={cart.length === 0}
                onClick={() => setShowConfirm(true)}
                className="h-14 rounded-2xl bg-rose-500 text-white font-bold text-xs uppercase tracking-widest premium-shadow hover:bg-rose-600 transition-all disabled:opacity-30 disabled:grayscale"
              >
                Pagar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Inventario ───────────────────────────────────────────────────────────────
function InventarioContent({ products, setProducts, loading }: { products: Product[], setProducts: React.Dispatch<React.SetStateAction<Product[]>>, loading: boolean }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [newProduct, setNewProduct] = useState({ nombre: "", categoria: "Cupcakes", stock: "", minimo: "", precio: "" });
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [filterCategoria, setFilterCategoria] = useState("Todos");
  const [filterEstado, setFilterEstado] = useState("Todos");

  const handleOpenAdd = () => {
    setEditingId(null);
    setNewProduct({ nombre: "", categoria: "Cupcakes", stock: "", minimo: "", precio: "" });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p: Product) => {
    setEditingId(p.id);
    setNewProduct({
      nombre: p.nombre,
      categoria: p.categoria,
      stock: p.stock.toString(),
      minimo: p.minimo.toString(),
      precio: p.precio.toString()
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    const productData = {
      ...newProduct,
      stock: parseInt(newProduct.stock),
      minimo: parseInt(newProduct.minimo),
      precio: parseFloat(newProduct.precio)
    };

    try {
      if (editingId) {
        // Editar
        const res = await fetch(`${API}/products/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(productData)
        });
        if (res.ok) {
          const updated = await res.json();
          setProducts(prev => prev.map(p => p.id === editingId ? updated : p));
          setIsModalOpen(false);
        }
      } else {
        // Agregar
        const res = await fetch(`${API}/products`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(productData)
        });
        if (res.ok) {
          const created = await res.json();
          setProducts(prev => [...prev, created]);
          setIsModalOpen(false);
          setNewProduct({ nombre: "", categoria: "Cupcakes", stock: "", minimo: "", precio: "" });
        }
      }
    } catch (err) {
      console.error("Error saving product:", err);
    }
    setSaving(false);
  };

  if (loading) return <Spinner />;

  const filteredProducts = products.filter(p => {
    const matchSearch = p.nombre.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCategoria === "Todos" || p.categoria === filterCategoria;
    const matchEst = filterEstado === "Todos" || p.estado === filterEstado;
    return matchSearch && matchCat && matchEst;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-semibold text-gray-800">Gestión de Inventario</h3>
        <button onClick={handleOpenAdd} className="bg-gradient-to-r from-pink-500 to-rose-500 text-white px-4 py-2 rounded-lg flex items-center space-x-2">
          <Plus size={18} />
          <span>Agregar Producto</span>
        </button>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-xl shadow-sm border border-pink-100 p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Búsqueda por nombre */}
          <div className="flex-1 relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar producto..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-pink-500 outline-none"
            />
          </div>

          {/* Filtro categoría */}
          <div className="flex flex-col gap-0.5">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider ml-1">Categoría</label>
            <select
              value={filterCategoria}
              onChange={e => setFilterCategoria(e.target.value)}
              className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-pink-500 outline-none bg-white text-gray-700 cursor-pointer"
            >
              <option value="Todos">Todas</option>
              <option value="Cupcakes">Cupcakes</option>
              <option value="Insumos">Insumos</option>
            </select>
          </div>

          {/* Filtro estado */}
          <div className="flex flex-col gap-0.5">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider ml-1">Estado</label>
            <select
              value={filterEstado}
              onChange={e => setFilterEstado(e.target.value)}
              className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-pink-500 outline-none bg-white text-gray-700 cursor-pointer"
            >
              <option value="Todos">Todos</option>
              <option value="En Stock">En Stock</option>
              <option value="Stock Bajo">Stock Bajo</option>
              <option value="Crítico">Crítico</option>
            </select>
          </div>
        </div>

        {/* Contador de resultados */}
        <p className="text-xs text-gray-400 mt-3">
          Mostrando <span className="font-bold text-gray-600">{filteredProducts.length}</span> de <span className="font-bold text-gray-600">{products.length}</span> productos
        </p>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="bg-gradient-to-r from-pink-500 to-rose-500 p-6 text-white text-center">
              <h3 className="text-xl font-bold">{editingId ? "Editar Producto" : "Nuevo Producto"}</h3>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-500 block mb-1 uppercase tracking-wider">Nombre del Producto</label>
                <input required type="text" placeholder="Ej. Cupcake de Vainilla" value={newProduct.nombre} onChange={e => setNewProduct({...newProduct, nombre: e.target.value})} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500 outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1 uppercase tracking-wider">Categoría</label>
                  <select value={newProduct.categoria} onChange={e => setNewProduct({...newProduct, categoria: e.target.value})} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500 outline-none">
                    <option value="Cupcakes">Cupcakes</option>
                    <option value="Insumos">Insumos</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1 uppercase tracking-wider">Precio ($)</label>
                  <input required type="number" step="0.01" placeholder="0.00" value={newProduct.precio} onChange={e => setNewProduct({...newProduct, precio: e.target.value})} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500 outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1 uppercase tracking-wider">Stock Actual</label>
                  <input required type="number" placeholder="0" value={newProduct.stock} onChange={e => setNewProduct({...newProduct, stock: e.target.value})} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500 outline-none" />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1 uppercase tracking-wider">Stock Mínimo</label>
                  <input required type="number" placeholder="0" value={newProduct.minimo} onChange={e => setNewProduct({...newProduct, minimo: e.target.value})} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500 outline-none" />
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3 bg-gray-100 rounded-xl font-bold">Cancelar</button>
                <button type="submit" disabled={saving} className="flex-1 py-3 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-xl font-bold disabled:opacity-60 text-sm">
                  {saving ? "Guardando..." : (editingId ? "Actualizar" : "Guardar")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-lg border border-pink-100 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gradient-to-r from-pink-500 to-rose-500 text-white">
            <tr>
              <th className="px-6 py-4 text-left">Producto</th>
              <th className="px-6 py-4 text-left">Categoría</th>
              <th className="px-6 py-4 text-left">Stock</th>
              <th className="px-6 py-4 text-left">Precio</th>
              <th className="px-6 py-4 text-left">Estado</th>
              <th className="px-6 py-4 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-pink-50">
            {filteredProducts.map(p => (
              <tr key={p.id} className="hover:bg-pink-50 transition-colors">
                <td className="px-6 py-4 font-medium">{p.nombre}</td>
                <td className="px-6 py-4">{p.categoria}</td>
                <td className="px-6 py-4 font-bold">{p.stock}</td>
                <td className="px-6 py-4 text-green-600 font-bold">${Number(p.precio).toFixed(2)}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                    p.estado === "En Stock" ? "bg-green-100 text-green-800" : 
                    p.estado === "Stock Bajo" ? "bg-yellow-100 text-yellow-800" : 
                    "bg-red-100 text-red-800"
                  }`}>
                    {p.estado}
                  </span>
                </td>
                <td className="px-6 py-4 text-center">
                  <button 
                    onClick={() => handleOpenEdit(p)}
                    className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Editar"
                  >
                    <Edit2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {filteredProducts.length === 0 && (
              <tr>
                <td colSpan={6} className="py-12 text-center text-gray-400 italic">
                  {products.length === 0 ? "No hay productos registrados" : "Sin resultados para los filtros aplicados"}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Empleados ────────────────────────────────────────────────────────────────
function EmpleadosContent({ employees, setEmployees, loading }: { employees: Employee[], setEmployees: React.Dispatch<React.SetStateAction<Employee[]>>, loading: boolean }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [newEmployee, setNewEmployee] = useState({ nombre: "", cargo: "Vendedor", turno: "Mañana", salario: "", estado: "Activo" });
  const [saving, setSaving] = useState(false);

  const handleOpenAdd = () => {
    setEditingId(null);
    setNewEmployee({ nombre: "", cargo: "Vendedor", turno: "Mañana", salario: "", estado: "Activo" });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (e: Employee) => {
    setEditingId(e.id);
    setNewEmployee({
      nombre: e.nombre,
      cargo: e.cargo,
      turno: e.turno,
      salario: e.salario.replace('$', ''),
      estado: e.estado
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setSaving(true);
    
    try {
      if (editingId) {
        const res = await fetch(`${API}/employees/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newEmployee)
        });
        if (res.ok) {
          const updated = await res.json();
          setEmployees(prev => prev.map(emp => emp.id === editingId ? updated : emp));
          setIsModalOpen(false);
        }
      } else {
        const res = await fetch(`${API}/employees`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newEmployee)
        });
        if (res.ok) {
          const created = await res.json();
          setEmployees(prev => [...prev, created]);
          setIsModalOpen(false);
          setNewEmployee({ nombre: "", cargo: "Vendedor", turno: "Mañana", salario: "", estado: "Activo" });
        }
      }
    } catch (err) {
      console.error("Error saving employee:", err);
    }
    setSaving(false);
  };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-1">Equipo de Trabajo</h3>
          <p className="text-[10px] font-medium text-rose-400 uppercase tracking-[0.2em]">Gestión de personal activo</p>
        </div>
        <button onClick={handleOpenAdd} className="h-12 px-6 bg-rose-500 text-white rounded-2xl flex items-center space-x-3 premium-shadow hover:bg-rose-600 transition-all hover:scale-105">
          <Plus size={18} strokeWidth={2.5} />
          <span className="text-xs font-bold uppercase tracking-widest">Nuevo Empleado</span>
        </button>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm flex items-center justify-center z-[100] p-6">
          <div className="glass-card rounded-4xl w-full max-w-md overflow-hidden premium-shadow animate-in zoom-in-95 duration-300">
            <div className="bg-rose-500 p-10 text-white text-center">
              <div className="text-5xl mb-4 drop-shadow-lg">👋</div>
              <h3 className="text-2xl font-bold tracking-tight">{editingId ? "Actualizar Perfil" : "Contratar Talento"}</h3>
              <p className="text-rose-100 text-xs font-medium uppercase tracking-widest mt-2 opacity-80">Completa los datos del empleado</p>
            </div>
            
            <form onSubmit={handleSubmit} className="p-10 space-y-6">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Nombre Completo</label>
                <input required type="text" placeholder="Ej. Juan Pérez" value={newEmployee.nombre} onChange={e => setNewEmployee({...newEmployee, nombre: e.target.value})} className="w-full h-12 px-4 rounded-2xl minimal-input text-sm font-medium" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Cargo</label>
                  <select value={newEmployee.cargo} onChange={e => setNewEmployee({...newEmployee, cargo: e.target.value})} className="w-full h-12 px-4 rounded-2xl minimal-input text-sm font-medium appearance-none">
                    <option value="Gerente">Gerente</option>
                    <option value="Repostero">Repostero</option>
                    <option value="Vendedor">Vendedor</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Turno</label>
                  <select value={newEmployee.turno} onChange={e => setNewEmployee({...newEmployee, turno: e.target.value})} className="w-full h-12 px-4 rounded-2xl minimal-input text-sm font-medium appearance-none">
                    <option value="Mañana">Mañana</option>
                    <option value="Tarde">Tarde</option>
                    <option value="Noche">Noche</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Salario ($)</label>
                  <input required type="text" placeholder="Ej. 1200" value={newEmployee.salario} onChange={e => setNewEmployee({...newEmployee, salario: e.target.value})} className="w-full h-12 px-4 rounded-2xl minimal-input text-sm font-medium" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Estado</label>
                  <select value={newEmployee.estado} onChange={e => setNewEmployee({...newEmployee, estado: e.target.value})} className="w-full h-12 px-4 rounded-2xl minimal-input text-sm font-medium appearance-none">
                    <option value="Activo">Activo</option>
                    <option value="Inactivo">Inactivo</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 h-14 rounded-2xl bg-gray-50 text-gray-400 font-bold text-xs uppercase tracking-widest hover:bg-gray-100 transition-colors">Cancelar</button>
                <button type="submit" disabled={saving} className="flex-1 h-14 rounded-2xl bg-rose-500 text-white font-bold text-xs uppercase tracking-widest premium-shadow hover:bg-rose-600 transition-all disabled:opacity-50">
                  {saving ? "..." : (editingId ? "Actualizar" : "Confirmar")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="glass-card rounded-4xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-rose-50/50">
                <th className="px-8 py-6 text-left text-[10px] font-bold text-gray-400 uppercase tracking-widest">Empleado</th>
                <th className="px-8 py-6 text-left text-[10px] font-bold text-gray-400 uppercase tracking-widest">Rol & Horario</th>
                <th className="px-8 py-6 text-left text-[10px] font-bold text-gray-400 uppercase tracking-widest">Compensación</th>
                <th className="px-8 py-6 text-left text-[10px] font-bold text-gray-400 uppercase tracking-widest">Estado</th>
                <th className="px-8 py-6 text-center text-[10px] font-bold text-gray-400 uppercase tracking-widest">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rose-50/50">
              {employees.map(e => (
                <tr key={e.id} className="hover:bg-rose-50/20 transition-colors group">
                  <td className="px-8 py-6">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center premium-shadow border border-rose-50 text-rose-500 group-hover:scale-110 transition-transform">
                        <User size={18} strokeWidth={2.5} />
                      </div>
                      <span className="font-bold text-gray-900 text-sm tracking-tight">{e.nombre}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex flex-col">
                      <span className="text-gray-800 text-sm font-medium">{e.cargo}</span>
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Turno {e.turno}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-sm font-bold text-gray-900">{e.salario}</td>
                  <td className="px-8 py-6">
                    <span className={`inline-flex px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                      e.estado === "Activo" 
                        ? "bg-green-100/50 text-green-600 border border-green-200/50" 
                        : "bg-gray-100/50 text-gray-400 border border-gray-200/50"
                    }`}>
                      {e.estado}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-center">
                    <button 
                      onClick={() => handleOpenEdit(e)}
                      className="p-3 text-gray-400 hover:text-rose-500 hover:bg-rose-50 rounded-2xl transition-all"
                    >
                      <Edit2 size={18} strokeWidth={2} />
                    </button>
                  </td>
                </tr>
              ))}
              {employees.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-20 text-center opacity-30">
                    <div className="text-4xl mb-4">👥</div>
                    <p className="text-[10px] font-bold uppercase tracking-widest">Sin registros de personal</p>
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

// ─── Pedidos ──────────────────────────────────────────────────────────────────
function PedidosContent({ pedidos, setPedidos, loading }: { pedidos: Pedido[], setPedidos: React.Dispatch<React.SetStateAction<Pedido[]>>, loading: boolean }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newPedido, setNewPedido] = useState({ cliente: "", fecha: "", entrega: "", productos: "", total: "", estado: "Pendiente" });
  const [saving, setSaving] = useState(false);
  const [filtroEstado, setFiltroEstado] = useState("Todos");
  const [busqueda, setBusqueda] = useState("");

  const handleOpenAdd = () => {
    setEditingId(null);
    setNewPedido({ cliente: "", fecha: new Date().toISOString().split('T')[0], entrega: "", productos: "", total: "", estado: "Pendiente" });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p: Pedido) => {
    setEditingId(p.id);
    setNewPedido({
      cliente: p.cliente,
      fecha: p.fecha,
      entrega: p.entrega,
      productos: p.productos,
      total: p.total.replace('$', ''),
      estado: p.estado
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      if (editingId) {
        const res = await fetch(`${API}/pedidos/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newPedido)
        });
        if (res.ok) {
          const updated = await res.json();
          setPedidos(prev => prev.map(p => p.id === editingId ? updated : p));
          setIsModalOpen(false);
        }
      } else {
        const res = await fetch(`${API}/pedidos`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newPedido)
        });
        if (res.ok) {
          const created = await res.json();
          setPedidos(prev => [...prev, created]);
          setIsModalOpen(false);
          setNewPedido({ cliente: "", fecha: "", entrega: "", productos: "", total: "", estado: "Pendiente" });
        }
      }
    } catch (err) {
      console.error("Error saving pedido:", err);
    }
    setSaving(false);
  };

  const getEstadoColor = (estado: string) => {
    switch(estado) {
      case "Completado": return "from-green-500 to-emerald-500";
      case "En Proceso": return "from-blue-500 to-cyan-500";
      case "Pendiente": return "from-rose-500 to-pink-500";
      default: return "from-gray-400 to-gray-500";
    }
  };

  const getEstadoIcon = (estado: string) => {
    switch(estado) {
      case "Completado": return "✓";
      case "En Proceso": return "⟳";
      case "Pendiente": return "◷";
      default: return "•";
    }
  };

  if (loading) return <Spinner />;

  const pedidosFiltrados = pedidos.filter(p => {
    const coincideBusqueda = p.cliente.toLowerCase().includes(busqueda.toLowerCase()) || p.productos.toLowerCase().includes(busqueda.toLowerCase());
    const coincideEstado = filtroEstado === "Todos" || p.estado === filtroEstado;
    return coincideBusqueda && coincideEstado;
  });

  const stats = [
    { label: "Total Pedidos", value: pedidos.length, color: "from-pink-500 to-rose-500" },
    { label: "Pendientes", value: pedidos.filter(p => p.estado === "Pendiente").length, color: "from-amber-500 to-orange-500" },
    { label: "En Proceso", value: pedidos.filter(p => p.estado === "En Proceso").length, color: "from-blue-500 to-cyan-500" },
    { label: "Completados", value: pedidos.filter(p => p.estado === "Completado").length, color: "from-green-500 to-emerald-500" },
  ];

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {stats.map((stat, i) => (
          <div key={i} className="glass-card rounded-4xl p-8 hover:scale-[1.02] transition-transform">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">{stat.label}</p>
            <div className="flex items-end justify-between">
              <h4 className="text-3xl font-bold text-gray-900 tracking-tighter">{stat.value}</h4>
              <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${stat.color} animate-pulse`}></div>
            </div>
          </div>
        ))}
      </div>

      {/* Header with filters Refinado */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div>
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-1">Listado de Pedidos</h3>
          <p className="text-[10px] font-medium text-rose-400 uppercase tracking-[0.2em]">Monitoreo de entregas y estados</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" />
            <input
              type="text"
              placeholder="Buscar pedido..."
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
              className="pl-11 pr-4 h-12 bg-white/50 border-none ring-1 ring-rose-100 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-rose-400 outline-none w-full sm:w-64 transition-all"
            />
          </div>
          <select
            value={filtroEstado}
            onChange={e => setFiltroEstado(e.target.value)}
            className="px-4 h-12 bg-white/50 border-none ring-1 ring-rose-100 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-rose-400 outline-none cursor-pointer appearance-none min-w-[160px]"
          >
            <option value="Todos">Todos</option>
            <option value="Pendiente">Pendientes</option>
            <option value="En Proceso">En Proceso</option>
            <option value="Completado">Completados</option>
          </select>
          <button onClick={handleOpenAdd} className="h-12 px-6 bg-rose-500 text-white rounded-2xl flex items-center justify-center space-x-3 premium-shadow hover:bg-rose-600 transition-all hover:scale-105 shrink-0">
            <Plus size={18} strokeWidth={2.5} />
            <span className="text-xs font-bold uppercase tracking-widest">Nuevo Pedido</span>
          </button>
        </div>
      </div>

      {/* Modal Minimalista */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm flex items-center justify-center z-[100] p-6">
          <div className="glass-card rounded-4xl w-full max-w-lg overflow-hidden premium-shadow animate-in zoom-in-95 duration-300">
            <div className="bg-rose-500 p-10 text-white text-center">
              <div className="text-5xl mb-4 drop-shadow-lg">📦</div>
              <h3 className="text-2xl font-bold tracking-tight">{editingId ? "Actualizar Pedido" : "Registrar Pedido"}</h3>
              <p className="text-rose-100 text-xs font-medium uppercase tracking-widest mt-2 opacity-80">Gestión de entregas Cakes & Co</p>
            </div>
            <form onSubmit={handleSubmit} className="p-10 space-y-6">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Nombre del Cliente</label>
                <input required type="text" placeholder="Ej. Ana García" value={newPedido.cliente} onChange={e => setNewPedido({...newPedido, cliente: e.target.value})} className="w-full h-12 px-4 rounded-2xl minimal-input text-sm font-medium" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Fecha Pedido</label>
                  <input required type="date" value={newPedido.fecha} onChange={e => setNewPedido({...newPedido, fecha: e.target.value})} className="w-full h-12 px-4 rounded-2xl minimal-input text-sm font-medium" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Fecha Entrega</label>
                  <input required type="date" value={newPedido.entrega} onChange={e => setNewPedido({...newPedido, entrega: e.target.value})} className="w-full h-12 px-4 rounded-2xl minimal-input text-sm font-medium" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Detalle de Productos</label>
                <input required type="text" placeholder="Ej. Cupcakes x12 surtidos" value={newPedido.productos} onChange={e => setNewPedido({...newPedido, productos: e.target.value})} className="w-full h-12 px-4 rounded-2xl minimal-input text-sm font-medium" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Importe Total ($)</label>
                  <input required type="number" step="0.01" placeholder="0.00" value={newPedido.total} onChange={e => setNewPedido({...newPedido, total: e.target.value})} className="w-full h-12 px-4 rounded-2xl minimal-input text-sm font-medium" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Estado</label>
                  <select value={newPedido.estado} onChange={e => setNewPedido({...newPedido, estado: e.target.value})} className="w-full h-12 px-4 rounded-2xl minimal-input text-sm font-medium appearance-none">
                    <option value="Pendiente">Pendiente</option>
                    <option value="En Proceso">En Proceso</option>
                    <option value="Completado">Completado</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 h-14 rounded-2xl bg-gray-50 text-gray-400 font-bold text-xs uppercase tracking-widest hover:bg-gray-100 transition-colors">Cancelar</button>
                <button type="submit" disabled={saving} className="flex-1 h-14 rounded-2xl bg-rose-500 text-white font-bold text-xs uppercase tracking-widest premium-shadow hover:bg-rose-600 transition-all disabled:opacity-50">
                  {saving ? "..." : (editingId ? "Actualizar" : "Registrar")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pedidos Grid Minimalista */}
      {pedidosFiltrados.length === 0 ? (
        <div className="glass-card rounded-4xl p-20 text-center opacity-40">
          <div className="text-5xl mb-6">📅</div>
          <h4 className="text-sm font-bold text-gray-900 uppercase tracking-widest">Sin resultados</h4>
          <p className="text-[10px] font-medium text-gray-400 uppercase tracking-wider mt-2">No se encontraron pedidos con estos filtros</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 pb-10">
          {pedidosFiltrados.map(pedido => (
            <div key={pedido.id} className="glass-card rounded-4xl p-8 hover:scale-[1.02] transition-transform group relative overflow-hidden">
              <div className="flex items-start justify-between mb-8">
                <div>
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-[10px] font-bold text-rose-400 uppercase tracking-widest">ID #{pedido.id.slice(-6)}</span>
                    <span className="w-1 h-1 bg-rose-200 rounded-full"></span>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{pedido.fecha}</span>
                  </div>
                  <h4 className="text-xl font-bold text-gray-900 tracking-tight group-hover:text-rose-500 transition-colors">{pedido.cliente}</h4>
                </div>
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-sm premium-shadow ${
                  pedido.estado === "Completado" ? "bg-green-500 text-white" : 
                  pedido.estado === "En Proceso" ? "bg-blue-500 text-white" : 
                  "bg-rose-500 text-white"
                }`}>
                  {getEstadoIcon(pedido.estado)}
                </div>
              </div>
              
              <div className="bg-rose-50/50 rounded-2xl p-5 mb-8 border border-rose-100/30">
                <p className="text-sm font-medium text-gray-700 leading-relaxed">{pedido.productos}</p>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-1">Entrega</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 rounded-full bg-rose-200"></div>
                    <span className="text-sm font-bold text-gray-900">{pedido.entrega}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-1 block">Total</span>
                  <span className="text-2xl font-bold text-gray-900 tracking-tighter">{pedido.total}</span>
                </div>
              </div>

              <button 
                onClick={() => handleOpenEdit(pedido)}
                className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 p-2 text-rose-500 bg-white rounded-xl premium-shadow border border-rose-50 transition-all hover:scale-110"
              >
                <Edit2 size={16} strokeWidth={2.5} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Finanzas ─────────────────────────────────────────────────────────────────
function FinanzasContent({ finanzas, setFinanzas, loading }: { finanzas: Finanza[], setFinanzas: React.Dispatch<React.SetStateAction<Finanza[]>>, loading: boolean }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newRegistro, setNewRegistro] = useState({ concepto: "", monto: "", tipo: "ingreso" as "ingreso" | "gasto", fecha: new Date().toISOString().split('T')[0] });
  const [saving, setSaving] = useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch(`${API}/finanzas`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...newRegistro, monto: parseFloat(newRegistro.monto) }) });
    if (res.ok) {
      const created = await res.json();
      setFinanzas(prev => [created, ...prev]);
      setIsModalOpen(false);
      setNewRegistro({ concepto: "", monto: "", tipo: "ingreso", fecha: new Date().toISOString().split('T')[0] });
    }
    setSaving(false);
  };

  const ingresos = finanzas.filter(f => f.tipo === "ingreso").reduce((s, f) => s + f.monto, 0);
  const gastos   = finanzas.filter(f => f.tipo === "gasto").reduce((s, f) => s + f.monto, 0);
  const balance  = ingresos - gastos;

  if (loading) return <Spinner />;

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-1">Control Financiero</h3>
          <p className="text-[10px] font-medium text-rose-400 uppercase tracking-[0.2em]">Balance general y registros</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="h-12 px-6 bg-rose-500 text-white rounded-2xl flex items-center space-x-3 premium-shadow hover:bg-rose-600 transition-all hover:scale-105">
          <Plus size={18} strokeWidth={2.5} />
          <span className="text-xs font-bold uppercase tracking-widest">Nuevo Registro</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="glass-card rounded-4xl p-8 hover:scale-[1.02] transition-transform">
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-10 h-10 bg-green-500 text-white rounded-2xl flex items-center justify-center premium-shadow">
              <DollarSign size={18} strokeWidth={2.5} />
            </div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">Total Ingresos</p>
          </div>
          <p className="text-4xl font-bold text-gray-900 tracking-tighter">${ingresos.toLocaleString()}</p>
        </div>
        
        <div className="glass-card rounded-4xl p-8 hover:scale-[1.02] transition-transform">
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-10 h-10 bg-rose-500 text-white rounded-2xl flex items-center justify-center premium-shadow">
              <DollarSign size={18} strokeWidth={2.5} />
            </div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">Total Gastos</p>
          </div>
          <p className="text-4xl font-bold text-gray-900 tracking-tighter">${gastos.toLocaleString()}</p>
        </div>

        <div className="glass-card rounded-4xl p-8 hover:scale-[1.02] transition-transform relative overflow-hidden">
          <div className="flex items-center space-x-4 mb-6 relative z-10">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center premium-shadow text-white ${balance >= 0 ? "bg-blue-500" : "bg-red-500"}`}>
              <DollarSign size={18} strokeWidth={2.5} />
            </div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">Balance Neto</p>
          </div>
          <p className={`text-4xl font-bold tracking-tighter relative z-10 ${balance >= 0 ? "text-gray-900" : "text-red-500"}`}>${balance.toLocaleString()}</p>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm flex items-center justify-center z-[100] p-6">
          <div className="glass-card rounded-4xl w-full max-w-md overflow-hidden premium-shadow animate-in zoom-in-95 duration-300">
            <div className="bg-rose-500 p-10 text-white text-center">
              <div className="text-5xl mb-4 drop-shadow-lg">💰</div>
              <h3 className="text-2xl font-bold tracking-tight">Nuevo Registro</h3>
              <p className="text-rose-100 text-xs font-medium uppercase tracking-widest mt-2 opacity-80">Entradas y salidas de caja</p>
            </div>
            <form onSubmit={handleAdd} className="p-10 space-y-6">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Concepto</label>
                <input required type="text" placeholder="Ej. Venta cupcakes x12" value={newRegistro.concepto} onChange={e => setNewRegistro({...newRegistro, concepto: e.target.value})} className="w-full h-12 px-4 rounded-2xl minimal-input text-sm font-medium" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Monto ($)</label>
                  <input required type="number" step="0.01" placeholder="0.00" value={newRegistro.monto} onChange={e => setNewRegistro({...newRegistro, monto: e.target.value})} className="w-full h-12 px-4 rounded-2xl minimal-input text-sm font-medium" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Tipo</label>
                  <select value={newRegistro.tipo} onChange={e => setNewRegistro({...newRegistro, tipo: e.target.value as "ingreso" | "gasto"})} className="w-full h-12 px-4 rounded-2xl minimal-input text-sm font-medium appearance-none">
                    <option value="ingreso">Ingreso</option>
                    <option value="gasto">Gasto</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Fecha</label>
                <input required type="date" value={newRegistro.fecha} onChange={e => setNewRegistro({...newRegistro, fecha: e.target.value})} className="w-full h-12 px-4 rounded-2xl minimal-input text-sm font-medium" />
              </div>
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 h-14 rounded-2xl bg-gray-50 text-gray-400 font-bold text-xs uppercase tracking-widest hover:bg-gray-100 transition-colors">Cancelar</button>
                <button type="submit" disabled={saving} className="flex-1 h-14 rounded-2xl bg-rose-500 text-white font-bold text-xs uppercase tracking-widest premium-shadow hover:bg-rose-600 transition-all disabled:opacity-50">
                  {saving ? "..." : "Confirmar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="glass-card rounded-4xl overflow-hidden mb-10">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-rose-50/50">
                <th className="px-8 py-6 text-left text-[10px] font-bold text-gray-400 uppercase tracking-widest">Concepto</th>
                <th className="px-8 py-6 text-left text-[10px] font-bold text-gray-400 uppercase tracking-widest">Fecha</th>
                <th className="px-8 py-6 text-left text-[10px] font-bold text-gray-400 uppercase tracking-widest">Tipo</th>
                <th className="px-8 py-6 text-right text-[10px] font-bold text-gray-400 uppercase tracking-widest">Monto</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rose-50/50">
              {finanzas.map(f => (
                <tr key={f.id} className="hover:bg-rose-50/20 transition-colors group">
                  <td className="px-8 py-6 font-bold text-gray-900 text-sm tracking-tight">{f.concepto}</td>
                  <td className="px-8 py-6 text-sm text-gray-400 font-medium">{f.fecha}</td>
                  <td className="px-8 py-6">
                    <span className={`inline-flex px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                      f.tipo === "ingreso" 
                        ? "bg-green-100/50 text-green-600 border border-green-200/50" 
                        : "bg-rose-100/50 text-rose-600 border border-rose-200/50"
                    }`}>
                      {f.tipo}
                    </span>
                  </td>
                  <td className={`px-8 py-6 text-right text-sm font-bold ${f.tipo === "ingreso" ? "text-green-600" : "text-rose-600"}`}>
                    {f.tipo === "ingreso" ? "+" : "-"}${Number(f.monto).toLocaleString()}
                  </td>
                </tr>
              ))}
              {finanzas.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-20 text-center opacity-30">
                    <div className="text-4xl mb-4">📊</div>
                    <p className="text-[10px] font-bold uppercase tracking-widest">Sin movimientos financieros</p>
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

export default App;
