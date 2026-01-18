import { useState, useEffect } from 'react';
import { getDashboardStats } from '../services/api';

export default function Dashboard() {
  const [stats, setStats] = useState({
    ventasHoy: 0,
    pedidosPendientes: 0,
    platosVendidos: 0,
    ingresosMes: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cargarStats = async () => {
      try {
        const data = await getDashboardStats();
        if (data) setStats(data);
      } catch (error) {
        console.error("Error cargando estadísticas:", error);
      } finally {
        setLoading(false);
      }
    };
    cargarStats();
  }, []);

  if (loading) return <div className="p-8 text-center">Cargando dashboard...</div>;

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Panel de Control</h1>

      <div className="grid grid-cols-1 md://grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* TARJETA 1 */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="text-gray-500 text-sm font-bold uppercase mb-1">Ventas de Hoy</div>
          <div className="text-3xl font-bold text-green-600">Bs. {stats.ventasHoy.toFixed(2)}</div>
        </div>

        {/* TARJETA 2 */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="text-gray-500 text-sm font-bold uppercase mb-1">Pedidos Pendientes</div>
          <div className="text-3xl font-bold text-orange-500">{stats.pedidosPendientes}</div>
        </div>

        {/* TARJETA 3 */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="text-gray-500 text-sm font-bold uppercase mb-1">Platos Vendidos</div>
          <div className="text-3xl font-bold text-blue-600">{stats.platosVendidos}</div>
        </div>

        {/* TARJETA 4 */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="text-gray-500 text-sm font-bold uppercase mb-1">Ingresos del Mes</div>
          <div className="text-3xl font-bold text-purple-600">Bs. {stats.ingresosMes.toFixed(2)}</div>
        </div>
      </div>

      <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 text-center">
        <h2 className="text-xl font-bold text-gray-700 mb-2">Bienvenido al Sistema Sr. Lechón</h2>
        <p className="text-gray-500">Selecciona una opción del menú lateral para comenzar.</p>
      </div>
    </div>
  );
}