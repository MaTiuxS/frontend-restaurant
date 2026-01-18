import { useState, useEffect } from 'react';
import { getDailyReport, getRangeReport } from '../services/api';

export default function Reportes() {
  const [esAdmin, setEsAdmin] = useState(true); // TODO: Sacar del contexto de Auth
  const [filtroMetodo, setFiltroMetodo] = useState("TODOS");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");

  const [movimientos, setMovimientos] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Cargar reporte de hoy al iniciar
    cargarReporteDiario();
  }, []);

  const cargarReporteDiario = async () => {
    try {
      setLoading(true);
      const data = await getDailyReport();
      if (data) setMovimientos(data);
    } catch (error) {
      console.error("Error cargando reporte diario:", error);
    } finally {
      setLoading(false);
    }
  };

  const buscarPorRango = async () => {
    if (!fechaInicio || !fechaFin) return alert("Seleccione ambas fechas");

    try {
      setLoading(true);
      const data = await getRangeReport(fechaInicio, fechaFin);
      if (data) setMovimientos(data);
    } catch (error) {
      console.error("Error cargando reporte por rango:", error);
    } finally {
      setLoading(false);
    }
  };

  // Filtrado local por método de pago (ya que la API devuelve todos los del rango/día)
  const movimientosFiltrados = movimientos.filter(m =>
    filtroMetodo === "TODOS" ? true : m.metodo === filtroMetodo
  );

  const totalVentas = movimientosFiltrados.reduce((acc, curr) => acc + curr.total, 0);
  const totalEfectivo = movimientosFiltrados.filter(m => m.metodo === "EFECTIVO").reduce((acc, curr) => acc + curr.total, 0);
  const totalQR = movimientosFiltrados.filter(m => m.metodo === "QR").reduce((acc, curr) => acc + curr.total, 0);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Reportes y Cierre de Caja</h1>

      {/* FILTROS */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-8">
        <div className="flex flex-wrap gap-4 items-end justify-between">

          <div className="flex gap-4 items-end">
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">Método de Pago</label>
              <select
                className="border border-gray-300 rounded-lg p-2 text-sm outline-none focus:border-orange-500"
                value={filtroMetodo}
                onChange={(e) => setFiltroMetodo(e.target.value)}
              >
                <option value="TODOS">Todos</option>
                <option value="EFECTIVO">Efectivo</option>
                <option value="QR">QR</option>
                <option value="CONSUME">Consume</option>
              </select>
            </div>

            {esAdmin && (
              <>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Desde</label>
                  <input type="date" className="border border-gray-300 rounded-lg p-2 text-sm" value={fechaInicio} onChange={(e) => setFechaInicio(e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Hasta</label>
                  <input type="date" className="border border-gray-300 rounded-lg p-2 text-sm" value={fechaFin} onChange={(e) => setFechaFin(e.target.value)} />
                </div>
                <button onClick={buscarPorRango} className="bg-gray-800 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-gray-900">
                  Buscar
                </button>
                <button onClick={cargarReporteDiario} className="text-blue-600 text-sm font-bold hover:underline ml-2">
                  Ver Hoy
                </button>
              </>
            )}
          </div>

          <div className="text-right">
            <div className="text-sm text-gray-500">Total Ventas</div>
            <div className="text-3xl font-bold text-gray-800">Bs. {totalVentas.toFixed(2)}</div>
          </div>
        </div>
      </div>

      {/* RESUMEN DE TARJETAS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-green-50 p-6 rounded-xl border border-green-100">
          <div className="text-green-800 font-bold mb-1">💵 Efectivo en Caja</div>
          <div className="text-2xl font-bold text-green-600">Bs. {totalEfectivo.toFixed(2)}</div>
        </div>
        <div className="bg-purple-50 p-6 rounded-xl border border-purple-100">
          <div className="text-purple-800 font-bold mb-1">📱 Pagos con QR</div>
          <div className="text-2xl font-bold text-purple-600">Bs. {totalQR.toFixed(2)}</div>
        </div>
        <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
          <div className="text-blue-800 font-bold mb-1">📊 Transacciones</div>
          <div className="text-2xl font-bold text-blue-600">{movimientosFiltrados.length}</div>
        </div>
      </div>

      {/* TABLA DETALLE */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-100 font-bold text-gray-700">Detalle de Movimientos</div>

        {loading ? (
          <div className="p-8 text-center text-gray-500">Cargando reporte...</div>
        ) : (
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
              <tr>
                <th className="p-4">Fecha/Hora</th>
                <th className="p-4">Cliente</th>
                <th className="p-4">Detalle</th>
                <th className="p-4">Método</th>
                <th className="p-4 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {movimientosFiltrados.map((mov) => (
                <tr key={mov.id} className="hover:bg-gray-50">
                  <td className="p-4 text-sm text-gray-600">
                    {mov.fecha || (mov.createdAt ? new Date(mov.createdAt).toLocaleString() : '')}
                  </td>
                  <td className="p-4 font-bold text-gray-800">{mov.cliente}</td>
                  <td className="p-4 text-sm text-gray-500">{mov.detalle || 'Consumo'}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${mov.metodo === 'EFECTIVO' ? 'bg-green-100 text-green-700' :
                        mov.metodo === 'QR' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'
                      }`}>
                      {mov.metodo}
                    </span>
                  </td>
                  <td className="p-4 text-right font-bold text-gray-800">Bs. {mov.total.toFixed(2)}</td>
                </tr>
              ))}
              {movimientosFiltrados.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-gray-400">No hay movimientos registrados</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}