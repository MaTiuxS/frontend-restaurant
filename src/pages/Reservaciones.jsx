import { useState, useEffect } from 'react';
import { getReservations, createReservation, updateReservationStatus } from '../services/api';

export default function Reservaciones() {
    const [reservas, setReservas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [mostrarModal, setMostrarModal] = useState(false);

    // Formulario
    const [formData, setFormData] = useState({
        cliente: "",
        fecha: "",
        hora: "",
        personas: 2
    });

    useEffect(() => {
        cargarReservas();
    }, []);

    const cargarReservas = async () => {
        try {
            setLoading(true);
            const data = await getReservations();
            if (data) setReservas(data);
        } catch (error) {
            console.error("Error cargando reservas:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const nuevaReserva = await createReservation(formData);
            setReservas([...reservas, nuevaReserva]);
            setMostrarModal(false);
            setFormData({ cliente: "", fecha: "", hora: "", personas: 2 });
            alert("Reserva creada correctamente");
        } catch (error) {
            console.error("Error creando reserva:", error);
            alert("Error al crear reserva");
        }
    };

    const cambiarEstado = async (id, nuevoEstado) => {
        try {
            await updateReservationStatus(id, nuevoEstado);
            setReservas(reservas.map(r => r.id === id ? { ...r, estado: nuevoEstado } : r));
        } catch (error) {
            console.error("Error actualizando estado:", error);
        }
    };

    if (loading) return <div className="p-8 text-center">Cargando reservas...</div>;

    return (
        <div className="p-8">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Gestión de Reservas</h1>
                <button
                    onClick={() => setMostrarModal(true)}
                    className="bg-orange-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-orange-700 transition shadow-lg flex items-center gap-2"
                >
                    <span>+</span> Nueva Reserva
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 text-xs font-bold text-gray-500 uppercase">
                        <tr>
                            <th className="p-4">Cliente</th>
                            <th className="p-4">Fecha y Hora</th>
                            <th className="p-4">Personas</th>
                            <th className="p-4">Estado</th>
                            <th className="p-4 text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {reservas.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="p-8 text-center text-gray-400">No hay reservas registradas.</td>
                            </tr>
                        ) : (
                            reservas.map((reserva) => (
                                <tr key={reserva.id} className="hover:bg-gray-50 transition">
                                    <td className="p-4 font-bold text-gray-800">{reserva.cliente}</td>
                                    <td className="p-4 text-sm text-gray-600">
                                        {reserva.fecha} <span className="text-gray-400">|</span> {reserva.hora}
                                    </td>
                                    <td className="p-4 text-sm text-gray-600">{reserva.personas}</td>
                                    <td className="p-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${reserva.estado === 'CONFIRMADA' ? 'bg-green-100 text-green-700 border-green-200' :
                                                reserva.estado === 'CANCELADA' ? 'bg-red-100 text-red-700 border-red-200' :
                                                    'bg-yellow-100 text-yellow-700 border-yellow-200'
                                            }`}>
                                            {reserva.estado}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right space-x-2">
                                        {reserva.estado === 'PENDIENTE' && (
                                            <>
                                                <button onClick={() => cambiarEstado(reserva.id, 'CONFIRMADA')} className="text-green-600 hover:text-green-800 font-bold text-xs">Confirmar</button>
                                                <button onClick={() => cambiarEstado(reserva.id, 'CANCELADA')} className="text-red-400 hover:text-red-600 font-bold text-xs">Cancelar</button>
                                            </>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* MODAL NUEVA RESERVA */}
            {mostrarModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Nueva Reserva</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Nombre Cliente</label>
                                <input
                                    type="text"
                                    name="cliente"
                                    required
                                    className="w-full p-2 border border-gray-300 rounded-lg focus:border-orange-500 outline-none"
                                    value={formData.cliente}
                                    onChange={handleInputChange}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Fecha</label>
                                    <input
                                        type="date"
                                        name="fecha"
                                        required
                                        className="w-full p-2 border border-gray-300 rounded-lg focus:border-orange-500 outline-none"
                                        value={formData.fecha}
                                        onChange={handleInputChange}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Hora</label>
                                    <input
                                        type="time"
                                        name="hora"
                                        required
                                        className="w-full p-2 border border-gray-300 rounded-lg focus:border-orange-500 outline-none"
                                        value={formData.hora}
                                        onChange={handleInputChange}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Cantidad de Personas</label>
                                <input
                                    type="number"
                                    name="personas"
                                    min="1"
                                    required
                                    className="w-full p-2 border border-gray-300 rounded-lg focus:border-orange-500 outline-none"
                                    value={formData.personas}
                                    onChange={handleInputChange}
                                />
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button type="button" onClick={() => setMostrarModal(false)} className="flex-1 py-2 text-gray-500 font-bold hover:bg-gray-100 rounded-lg">Cancelar</button>
                                <button type="submit" className="flex-1 py-2 bg-orange-600 text-white font-bold rounded-lg hover:bg-orange-700">Guardar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
