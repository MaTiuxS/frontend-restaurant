import { useState, useEffect } from 'react';
import { getDebts, payDebt } from '../services/api';

export default function Deudas() {
  const [clienteSeleccionado, setClienteSeleccionado] = useState(null);
  const [itemsSeleccionados, setItemsSeleccionados] = useState([]);
  const [mostrarModalPago, setMostrarModalPago] = useState(false);
  const [metodoPago, setMetodoPago] = useState("EFECTIVO");
  const [montoRecibido, setMontoRecibido] = useState("");

  const [deudasDetalladas, setDeudasDetalladas] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    cargarDeudas();
  }, []);

  const cargarDeudas = async () => {
    try {
      setLoading(true);
      const data = await getDebts();
      if (data) setDeudasDetalladas(data);
    } catch (error) {
      console.error("Error cargando deudas:", error);
    } finally {
      setLoading(false);
    }
  };

  // Agrupar deudas por cliente
  const clientesConDeuda = [...new Set(deudasDetalladas.map(d => d.clienteId))].map(id => {
    const items = deudasDetalladas.filter(d => d.clienteId === id);
    const total = items.reduce((acc, curr) => acc + curr.precio, 0);
    return {
      id,
      nombre: items[0].cliente,
      totalDeuda: total,
      items
    };
  });

  const itemsDelCliente = clienteSeleccionado
    ? deudasDetalladas.filter(d => d.clienteId === clienteSeleccionado)
    : [];

  const toggleItem = (id) => {
    if (itemsSeleccionados.includes(id)) {
      setItemsSeleccionados(itemsSeleccionados.filter(i => i !== id));
    } else {
      setItemsSeleccionados([...itemsSeleccionados, id]);
    }
  };

  const totalA_Pagar = itemsDelCliente
    .filter(item => itemsSeleccionados.includes(item.id))
    .reduce((acc, curr) => acc + curr.precio, 0);

  const cambio = montoRecibido ? (parseFloat(montoRecibido) - totalA_Pagar) : 0;

  const procesarPago = async () => {
    if (metodoPago === 'EFECTIVO' && cambio < 0) {
      return alert("El monto recibido es insuficiente");
    }

    try {
      await payDebt({
        clienteId: clienteSeleccionado,
        items: itemsSeleccionados,
        total: totalA_Pagar,
        metodoPago
      });
      alert("¡Pago registrado con éxito!");
      setMostrarModalPago(false);
      setClienteSeleccionado(null);
      setItemsSeleccionados([]);
      setMontoRecibido("");
      cargarDeudas();
    } catch (error) {
      console.error("Error procesando pago de deuda:", error);
      alert("Error al procesar el pago");
    }
  };

  if (loading) return <div className="p-8 text-center">Cargando deudas...</div>;

  return (
    <div className="p-8 flex gap-6 h-screen overflow-hidden">
      {/* LISTA DE CLIENTES DEUDORES */}
      <div className="w-1/3 bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-100 bg-gray-50">
          <h2 className="font-bold text-gray-700">Clientes con Deuda</h2>
          <p className="text-xs text-gray-500">{clientesConDeuda.length} clientes pendientes</p>
        </div>
        <div className="overflow-y-auto flex-1 p-2 space-y-2">
          {clientesConDeuda.map(cliente => (
            <div
              key={cliente.id}
              onClick={() => {
                setClienteSeleccionado(cliente.id);
                setItemsSeleccionados([]);
              }}
              className={`p-4 rounded-lg cursor-pointer border transition-all ${clienteSeleccionado === cliente.id
                  ? 'bg-orange-50 border-orange-200 shadow-sm'
                  : 'bg-white border-gray-100 hover:bg-gray-50'
                }`}
            >
              <div className="flex justify-between items-start mb-1">
                <div className="font-bold text-gray-800">{cliente.nombre}</div>
                <div className="text-xs font-bold bg-red-100 text-red-600 px-2 py-1 rounded-full">
                  Bs. {cliente.totalDeuda.toFixed(2)}
                </div>
              </div>
              <div className="text-xs text-gray-500">
                {cliente.items.length} items pendientes
              </div>
            </div>
          ))}
          {clientesConDeuda.length === 0 && (
            <div className="p-8 text-center text-gray-400">No hay clientes con deuda</div>
          )}
        </div>
      </div>

      {/* DETALLE DE DEUDA DEL CLIENTE */}
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col">
        {clienteSeleccionado ? (
          <>
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  {clientesConDeuda.find(c => c.id === clienteSeleccionado)?.nombre}
                </h2>
                <p className="text-sm text-gray-500">Selecciona los items que va a pagar</p>
              </div>
              {itemsSeleccionados.length > 0 && (
                <div className="text-right">
                  <div className="text-sm text-gray-500">Total a Pagar</div>
                  <div className="text-2xl font-bold text-green-600">Bs. {totalA_Pagar.toFixed(2)}</div>
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              <table className="w-full text-left">
                <thead className="text-xs text-gray-500 uppercase bg-gray-50">
                  <tr>
                    <th className="p-3 rounded-l-lg">
                      <input
                        type="checkbox"
                        onChange={(e) => {
                          if (e.target.checked) {
                            setItemsSeleccionados(itemsDelCliente.map(i => i.id));
                          } else {
                            setItemsSeleccionados([]);
                          }
                        }}
                        checked={itemsSeleccionados.length === itemsDelCliente.length}
                      />
                    </th>
                    <th className="p-3">Fecha</th>
                    <th className="p-3">Detalle</th>
                    <th className="p-3 text-right rounded-r-lg">Monto</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {itemsDelCliente.map(item => (
                    <tr
                      key={item.id}
                      className={`hover:bg-gray-50 cursor-pointer ${itemsSeleccionados.includes(item.id) ? 'bg-blue-50' : ''}`}
                      onClick={() => toggleItem(item.id)}
                    >
                      <td className="p-3">
                        <input
                          type="checkbox"
                          checked={itemsSeleccionados.includes(item.id)}
                          readOnly
                        />
                      </td>
                      <td className="p-3 text-sm text-gray-600">{item.fecha}</td>
                      <td className="p-3 font-medium text-gray-800">{item.plato}</td>
                      <td className="p-3 text-right font-bold text-gray-600">Bs. {item.precio.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-4 border-t border-gray-200 bg-gray-50">
              <button
                disabled={itemsSeleccionados.length === 0}
                onClick={() => setMostrarModalPago(true)}
                className={`w-full py-4 rounded-xl font-bold text-lg shadow-lg transition-all ${itemsSeleccionados.length > 0
                    ? 'bg-green-600 text-white hover:bg-green-700 hover:scale-[1.01]'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
              >
                {itemsSeleccionados.length > 0
                  ? `Cobrar Bs. ${totalA_Pagar.toFixed(2)}`
                  : 'Selecciona items para cobrar'}
              </button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
            <div className="text-6xl mb-4">👈</div>
            <p>Selecciona un cliente para ver su detalle</p>
          </div>
        )}
      </div>

      {/* MODAL DE PAGO */}
      {mostrarModalPago && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            <div className="bg-green-600 p-6 text-white text-center">
              <h2 className="text-2xl font-bold">Confirmar Pago</h2>
              <p className="opacity-90">Registrar pago de deuda</p>
            </div>

            <div className="p-6 space-y-6">
              <div className="text-center">
                <div className="text-sm text-gray-500 mb-1">Total a Cobrar</div>
                <div className="text-4xl font-bold text-gray-800">Bs. {totalA_Pagar.toFixed(2)}</div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Método de Pago</label>
                <div className="grid grid-cols-2 gap-3">
                  {['EFECTIVO', 'QR'].map(metodo => (
                    <button
                      key={metodo}
                      onClick={() => setMetodoPago(metodo)}
                      className={`py-3 rounded-xl font-bold border-2 transition-all ${metodoPago === metodo
                          ? 'border-green-500 bg-green-50 text-green-700'
                          : 'border-gray-200 text-gray-500 hover:border-gray-300'
                        }`}
                    >
                      {metodo}
                    </button>
                  ))}
                </div>
              </div>

              {metodoPago === 'EFECTIVO' && (
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Monto Recibido</label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 text-gray-400 font-bold">Bs.</span>
                    <input
                      type="number"
                      className="w-full bg-gray-100 border-2 border-transparent focus:bg-white focus:border-green-500 rounded-xl py-3 pl-10 pr-4 font-bold text-lg outline-none transition-all"
                      placeholder="0.00"
                      value={montoRecibido}
                      onChange={(e) => setMontoRecibido(e.target.value)}
                      autoFocus
                    />
                  </div>
                  {montoRecibido && (
                    <div className={`mt-3 p-3 rounded-lg flex justify-between items-center ${cambio >= 0 ? 'bg-blue-50 text-blue-800' : 'bg-red-50 text-red-800'
                      }`}>
                      <span className="font-bold text-sm">Cambio a devolver:</span>
                      <span className="font-bold text-xl">Bs. {cambio >= 0 ? cambio.toFixed(2) : '---'}</span>
                    </div>
                  )}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setMostrarModalPago(false)}
                  className="flex-1 py-3 text-gray-500 font-bold hover:bg-gray-100 rounded-xl transition"
                >
                  Cancelar
                </button>
                <button
                  onClick={procesarPago}
                  className="flex-1 py-3 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 shadow-lg hover:shadow-xl transition transform active:scale-95"
                >
                  Confirmar Pago
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}