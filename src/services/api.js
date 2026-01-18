import { api } from "../config/axios";

// --- CONFIGURACIÓN DE MOCK ---
const USE_MOCK = false; // Cambiar a false cuando el backend esté listo

// --- DATOS MOCK ---
const mockData = {
  menu: {
    precioAlmuerzo: 15.00,
    sopa: "Sopa de Maní",
    segundos: [
      { id: 1, nombre: "Sajta de Pollo", stock: 20 },
      { id: 2, nombre: "Picante Mixto", stock: 15 },
      { id: 3, nombre: "Milanesa de Res", stock: 10 }
    ],
    extras: [
      { id: 101, nombre: "Chicharrón", precio: 45.00 },
      { id: 102, nombre: "Pique Macho", precio: 50.00 }
    ]
  },
  orders: [
    {
      id: 1,
      cliente: "Juan Perez",
      tipo: "LOCAL",
      estado: "PENDIENTE",
      total: 30.00,
      createdAt: new Date().toISOString(),
      items: [
        { nombre: "Almuerzo(Sajta de Pollo)", precio: 15.00, cantidad: 2 }
      ]
    },
    {
      id: 2,
      cliente: "Maria Lopez",
      tipo: "LLEVAR",
      estado: "LISTO",
      total: 45.00,
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      items: [
        { nombre: "Chicharrón", precio: 45.00, cantidad: 1 }
      ]
    }
  ],
  users: [
    { id: 1, nombre: "Administrador", email: "admin@srlechon.com", rol: "ADMIN", estado: "ACTIVO" },
    { id: 2, nombre: "Cajero 1", email: "cajero1@srlechon.com", rol: "CAJERO", estado: "ACTIVO" }
  ],
  debts: [
    {
      id: 1,
      cliente: "Pedro Picapiedra",
      totalDeuda: 150.00,
      pedidos: [
        { id: 10, fecha: "2023-10-20", total: 50.00 },
        { id: 12, fecha: "2023-10-21", total: 100.00 }
      ]
    },
    {
      id: 2,
      cliente: "Pablo Marmol",
      totalDeuda: 45.00,
      pedidos: [
        { id: 15, fecha: "2023-10-25", total: 45.00 }
      ]
    }
  ],
  reservations: [
    { id: 1, cliente: "Carlos Ruiz", fecha: "2023-10-28", hora: "12:30", personas: 4, estado: "PENDIENTE" },
    { id: 2, cliente: "Ana Gomez", fecha: "2023-10-28", hora: "13:00", personas: 2, estado: "CONFIRMADA" }
  ],
  dailyReport: {
    totalVentas: 1500.00,
    cantidadPedidos: 45,
    metodosPago: { "EFECTIVO": 1000, "QR": 300, "DEUDA": 200 },
    platosVendidos: [
      { nombre: "Sajta de Pollo", cantidad: 20 },
      { nombre: "Picante Mixto", cantidad: 15 }
    ]
  },
  dashboardStats: {
    ventasHoy: 1500.00,
    pedidosPendientes: 5,
    platosVendidos: 45,
    ingresosMes: 12500.00
  }
};

// Helper para simular delay
const mockDelay = (data) => new Promise(resolve => setTimeout(() => resolve(data), 500));

// --- AUTH ---
export const login = async (credentials) => {
  if (USE_MOCK) {
    if (credentials.email === "admin@srlechon.com" && credentials.password === "admin123") {
      return mockDelay({ token: "mock-jwt-token", user: { name: "Admin", role: "ADMIN" } });
    }
    return Promise.reject({ response: { data: { message: "Credenciales inválidas" } } });
  }
  const { data } = await api.post("/api/auth/login", credentials);
  return data;
};

// --- MENU ---
export const getDailyMenu = async () => {
  if (USE_MOCK) return mockDelay(mockData.menu);
  const { data } = await api.get("/api/menu/today");
  return data;
};

export const saveDailyMenu = async (menuData) => {
  if (USE_MOCK) {
    mockData.menu = { ...mockData.menu, ...menuData };
    return mockDelay({ message: "Menú actualizado" });
  }
  const { data } = await api.post("/api/menu", menuData);
  return data;
};

// --- PEDIDOS (ORDERS) ---
export const getOrders = async (params) => {
  if (USE_MOCK) return mockDelay(mockData.orders);
  const { data } = await api.get("/api/orders", { params });
  return data;
};

export const createOrder = async (orderData) => {
  if (USE_MOCK) {
    const newOrder = { ...orderData, id: Date.now(), createdAt: new Date().toISOString(), estado: "PENDIENTE" };
    mockData.orders.unshift(newOrder);
    return mockDelay(newOrder);
  }
  const { data } = await api.post("/api/orders", orderData);
  return data;
};

export const updateOrderStatus = async (id, status) => {
  if (USE_MOCK) {
    const order = mockData.orders.find(o => o.id === id);
    if (order) order.estado = status;
    return mockDelay(order);
  }
  const { data } = await api.patch(`/api/orders/${id}/status`, { status });
  return data;
};

export const payOrder = async (id, paymentData) => {
  if (USE_MOCK) {
    const order = mockData.orders.find(o => o.id === id);
    if (order) order.estado = "COMPLETADO";
    return mockDelay({ message: "Pago procesado" });
  }
  const { data } = await api.post(`/api/orders/${id}/pay`, paymentData);
  return data;
};

// --- RESERVAS (RESERVATIONS) ---
export const getReservations = async () => {
  if (USE_MOCK) return mockDelay(mockData.reservations);
  const { data } = await api.get("/api/reservations");
  return data;
};

export const createReservation = async (reservationData) => {
  if (USE_MOCK) {
    const newRes = { ...reservationData, id: Date.now(), estado: "PENDIENTE" };
    mockData.reservations.push(newRes);
    return mockDelay(newRes);
  }
  const { data } = await api.post("/api/reservations", reservationData);
  return data;
};

export const updateReservationStatus = async (id, status) => {
  if (USE_MOCK) {
    const res = mockData.reservations.find(r => r.id === id);
    if (res) res.estado = status;
    return mockDelay(res);
  }
  const { data } = await api.patch(`/api/reservations/${id}/status`, { status });
  return data;
};

// --- USUARIOS (USERS) ---
export const getUsers = async () => {
  if (USE_MOCK) return mockDelay(mockData.users);
  const { data } = await api.get("/api/users");
  return data;
};

export const createUser = async (userData) => {
  if (USE_MOCK) {
    const newUser = { ...userData, id: Date.now(), estado: "ACTIVO" };
    mockData.users.push(newUser);
    return mockDelay(newUser);
  }
  const { data } = await api.post("/api/users", userData);
  return data;
};

export const deleteUser = async (id) => {
  if (USE_MOCK) {
    mockData.users = mockData.users.filter(u => u.id !== id);
    return mockDelay({ message: "Usuario eliminado" });
  }
  const { data } = await api.delete(`/api/users/${id}`);
  return data;
};

// --- REPORTES (REPORTS) ---
export const getDailyReport = async () => {
  if (USE_MOCK) return mockDelay(mockData.dailyReport);
  const { data } = await api.get("/api/reports/daily");
  return data;
};

export const getRangeReport = async (startDate, endDate) => {
  if (USE_MOCK) return mockDelay(mockData.dailyReport); // Retornamos el mismo reporte por ahora
  const { data } = await api.get("/api/reports/range", { params: { startDate, endDate } });
  return data;
};

// --- DEUDAS (DEBTS) ---
export const getDebts = async () => {
  if (USE_MOCK) return mockDelay(mockData.debts);
  const { data } = await api.get("/api/debts");
  return data;
};

export const payDebt = async (paymentData) => {
  if (USE_MOCK) return mockDelay({ message: "Deuda pagada" });
  const { data } = await api.post("/api/debts/pay", paymentData);
  return data;
};

// --- DASHBOARD ---
export const getDashboardStats = async () => {
  if (USE_MOCK) return mockDelay(mockData.dashboardStats);
  const { data } = await api.get("/api/dashboard/stats");
  return data;
};
