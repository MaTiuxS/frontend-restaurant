import { useState, useEffect } from 'react';
import { getUsers, createUser, deleteUser } from '../services/api';

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mostrarModal, setMostrarModal] = useState(false);

  const [nuevoUsuario, setNuevoUsuario] = useState({
    nombre: "",
    email: "",
    password: "",
    rol: "EMPLEADO",
    telefono: ""
  });

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const cargarUsuarios = async () => {
    try {
      setLoading(true);
      const data = await getUsers();
      if (data) {
        setUsuarios(data);
      }
    } catch (error) {
      console.error("Error cargando usuarios:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setNuevoUsuario({
      ...nuevoUsuario,
      [e.target.name]: e.target.value
    });
  };

  const guardarUsuario = async (e) => {
    e.preventDefault();
    try {
      await createUser(nuevoUsuario);
      alert("Usuario creado correctamente");
      cerrarModal();
      cargarUsuarios();
    } catch (error) {
      console.error("Error creando usuario:", error);
      alert("Error al crear usuario");
    }
  };

  const eliminarUsuario = async (id) => {
    if (!window.confirm("¿Estás seguro de eliminar este usuario?")) return;
    try {
      await deleteUser(id);
      setUsuarios(usuarios.filter(u => u.id !== id));
    } catch (error) {
      console.error("Error eliminando usuario:", error);
      alert("Error al eliminar usuario");
    }
  };

  const cerrarModal = () => {
    setMostrarModal(false);
    setNuevoUsuario({
      nombre: "",
      email: "",
      password: "",
      rol: "EMPLEADO",
      telefono: ""
    });
  };

  if (loading) return <div className="p-8 text-center">Cargando usuarios...</div>;

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Gestión de Usuarios</h1>
        <button
          onClick={() => setMostrarModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-blue-700 transition shadow-md"
        >
          + Nuevo Usuario
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="p-4 font-bold text-gray-600 text-sm">Nombre</th>
              <th className="p-4 font-bold text-gray-600 text-sm">Email</th>
              <th className="p-4 font-bold text-gray-600 text-sm">Rol</th>
              <th className="p-4 font-bold text-gray-600 text-sm">Teléfono</th>
              <th className="p-4 font-bold text-gray-600 text-sm">Estado</th>
              <th className="p-4 font-bold text-gray-600 text-sm text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((usuario) => (
              <tr key={usuario.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                <td className="p-4 font-bold text-gray-800">{usuario.nombre}</td>
                <td className="p-4 text-gray-600">{usuario.email}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${usuario.rol === 'ADMIN' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                    }`}>
                    {usuario.rol}
                  </span>
                </td>
                <td className="p-4 text-gray-600">{usuario.telefono}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${usuario.estado === 'ACTIVO' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                    {usuario.estado}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <button className="text-blue-600 font-bold hover:underline mr-3">Editar</button>
                  <button onClick={() => eliminarUsuario(usuario.id)} className="text-red-600 font-bold hover:underline">Eliminar</button>
                </td>
              </tr>
            ))}
            {usuarios.length === 0 && (
              <tr>
                <td colSpan="6" className="p-8 text-center text-gray-400">No hay usuarios registrados</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL NUEVO USUARIO */}
      {mostrarModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Registrar Nuevo Usuario</h2>

            <form onSubmit={guardarUsuario} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Nombre Completo</label>
                <input
                  type="text"
                  name="nombre"
                  required
                  className="w-full border border-gray-300 rounded-lg p-2 focus:border-blue-500 outline-none"
                  value={nuevoUsuario.nombre}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Correo Electrónico</label>
                <input
                  type="email"
                  name="email"
                  required
                  className="w-full border border-gray-300 rounded-lg p-2 focus:border-blue-500 outline-none"
                  value={nuevoUsuario.email}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Contraseña</label>
                <input
                  type="password"
                  name="password"
                  required
                  className="w-full border border-gray-300 rounded-lg p-2 focus:border-blue-500 outline-none"
                  value={nuevoUsuario.password}
                  onChange={handleChange}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Rol</label>
                  <select
                    name="rol"
                    className="w-full border border-gray-300 rounded-lg p-2 focus:border-blue-500 outline-none"
                    value={nuevoUsuario.rol}
                    onChange={handleChange}
                  >
                    <option value="EMPLEADO">Empleado</option>
                    <option value="ADMIN">Administrador</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Teléfono</label>
                  <input
                    type="tel"
                    name="telefono"
                    className="w-full border border-gray-300 rounded-lg p-2 focus:border-blue-500 outline-none"
                    value={nuevoUsuario.telefono}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button type="button" onClick={cerrarModal} className="flex-1 py-2 text-gray-600 font-bold hover:bg-gray-100 rounded-lg">Cancelar</button>
                <button type="submit" className="flex-1 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 shadow-md">Guardar Usuario</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}