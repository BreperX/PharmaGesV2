(function () {
  const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '::1']);
  const DEMO_FLAG = 'pharmages_demo_enabled';
  const OFFLINE_FLAG = 'pharmages_demo_api_offline';
  const DATA_KEY = 'pharmages_demo_data_v1';
  const NOTICE_DISMISSED_KEY = 'pharmages_demo_notice_dismissed';
  const DEMO_EMAIL = 'demo@pharmages.local';
  const DEMO_PASSWORD = 'demo123';
  const isLocalHost = LOCAL_HOSTS.has(window.location.hostname);
  const isFileProtocol = window.location.protocol === 'file:';
  const requestedByUrl = new URLSearchParams(window.location.search).get('demo') === '1';

  if (!isLocalHost && !isFileProtocol) {
    sessionStorage.removeItem(DEMO_FLAG);
    sessionStorage.removeItem(OFFLINE_FLAG);
    if (localStorage.getItem('token') === 'demo-local-token') {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
    }
  } else if (requestedByUrl || isFileProtocol) {
    sessionStorage.setItem(DEMO_FLAG, '1');
  }

  const enabled = isFileProtocol ||
    (isLocalHost && (requestedByUrl || sessionStorage.getItem(DEMO_FLAG) === '1'));

  if (enabled && isFileProtocol) {
    sessionStorage.setItem(OFFLINE_FLAG, '1');
  }

  if (enabled && !requestedByUrl) {
    const url = new URL(window.location.href);
    url.searchParams.set('demo', '1');
    window.history.replaceState(null, '', url);
  }

  window.PharmaGesDemo = {
    enabled,
    email: DEMO_EMAIL,
    password: DEMO_PASSWORD,
    isBackendOffline: () => enabled && sessionStorage.getItem(OFFLINE_FLAG) === '1',
    authenticate(email, password) {
      return enabled &&
        sessionStorage.getItem(OFFLINE_FLAG) === '1' &&
        String(email).toLowerCase() === DEMO_EMAIL &&
        password === DEMO_PASSWORD;
    }
  };

  if (!enabled) return;

  const nativeFetch = window.fetch.bind(window);
  const localApiHost = hostname => LOCAL_HOSTS.has(hostname);

  function isoDate(offsetDays) {
    const date = new Date();
    date.setDate(date.getDate() + offsetDays);
    return date.toISOString().slice(0, 10);
  }

  function createInitialData() {
    const medications = [
      { id: 1, codigo: 'MED-001', nombre: 'Acetaminofén 500mg', descripcion: 'Analgésico y antipirético', stock: 120, stockMinimo: 20, stockMaximo: 200, precioCompra: 350, precioVenta: 700, fechaCaducidad: isoDate(240), alertaVencimientoDias: 30 },
      { id: 2, codigo: 'MED-002', nombre: 'Ibuprofeno 400mg', descripcion: 'Antiinflamatorio', stock: 8, stockMinimo: 15, stockMaximo: 100, precioCompra: 600, precioVenta: 1200, fechaCaducidad: isoDate(180), alertaVencimientoDias: 30 },
      { id: 3, codigo: 'MED-003', nombre: 'Amoxicilina 500mg', descripcion: 'Antibiótico', stock: 45, stockMinimo: 10, stockMaximo: 100, precioCompra: 900, precioVenta: 1800, fechaCaducidad: isoDate(12), alertaVencimientoDias: 30 },
      { id: 4, codigo: 'MED-004', nombre: 'Loratadina 10mg', descripcion: 'Antihistamínico', stock: 0, stockMinimo: 10, stockMaximo: 80, precioCompra: 400, precioVenta: 950, fechaCaducidad: isoDate(200), alertaVencimientoDias: 30 },
      { id: 5, codigo: 'MED-005', nombre: 'Omeprazol 20mg', descripcion: 'Protector gástrico', stock: 72, stockMinimo: 15, stockMaximo: 120, precioCompra: 500, precioVenta: 1100, fechaCaducidad: isoDate(150), alertaVencimientoDias: 30 },
      { id: 6, codigo: 'MED-006', nombre: 'Vitamina C 1g', descripcion: 'Suplemento vitamínico', stock: 32, stockMinimo: 10, stockMaximo: 90, precioCompra: 800, precioVenta: 1600, fechaCaducidad: isoDate(300), alertaVencimientoDias: 30 },
      { id: 7, codigo: 'MED-007', nombre: 'Loratadina jarabe', descripcion: 'Antihistamínico pediátrico', stock: 24, stockMinimo: 8, stockMaximo: 60, precioCompra: 1200, precioVenta: 2500, fechaCaducidad: isoDate(90), alertaVencimientoDias: 30 },
      { id: 8, codigo: 'MED-008', nombre: 'Crema de hidrocortisona', descripcion: 'Crema tópica', stock: 18, stockMinimo: 5, stockMaximo: 50, precioCompra: 1700, precioVenta: 3200, fechaCaducidad: isoDate(270), alertaVencimientoDias: 30 }
    ];

    const users = [
      { id: 1, nombre: 'Demo', apellido: 'Administrador', email: DEMO_EMAIL, rol: 'Administrador', esActivo: true, creadoEn: new Date().toISOString() },
      { id: 2, nombre: 'Laura', apellido: 'Gómez', email: 'laura@pharmages.local', rol: 'Gerente', esActivo: true, creadoEn: new Date().toISOString() },
      { id: 3, nombre: 'Carlos', apellido: 'Pérez', email: 'carlos@pharmages.local', rol: 'Empleado', esActivo: true, creadoEn: new Date().toISOString() }
    ];

    const sales = [
      { id: 1, numeroCorrelativo: 'F-00001', estado: 'activa', usuarioNombre: 'Demo', subtotal: 2500, total: 2500, efectivoRecibido: 5000, cambio: 2500, creadoEn: new Date(Date.now() - 2 * 86400000).toISOString(), detalles: [{ medicamentoNombre: medications[0].nombre, medicamentoCodigo: medications[0].codigo, cantidad: 2, precioUnitario: 700, subtotal: 1400 }, { medicamentoNombre: medications[4].nombre, medicamentoCodigo: medications[4].codigo, cantidad: 1, precioUnitario: 1100, subtotal: 1100 }] },
      { id: 2, numeroCorrelativo: 'F-00002', estado: 'activa', usuarioNombre: 'Demo', subtotal: 3600, total: 3600, efectivoRecibido: 5000, cambio: 1400, creadoEn: new Date(Date.now() - 86400000).toISOString(), detalles: [{ medicamentoNombre: medications[2].nombre, medicamentoCodigo: medications[2].codigo, cantidad: 2, precioUnitario: 1800, subtotal: 3600 }] }
    ];
    const movements = [
      { medicamentoId: 1, tipo: 'entrada', cantidad: 120, stockAnterior: 0, stockNuevo: 120, motivo: 'Ingreso inicial de medicamento', creadoEn: new Date().toISOString(), usuario: 'Demo' }
    ];

    return { medications, users, sales, movements, nextMedicationId: 9, nextUserId: 4, nextSaleId: 3 };
  }

  function loadData() {
    const stored = localStorage.getItem(DATA_KEY);
    if (!stored) return createInitialData();
    try {
      return JSON.parse(stored);
    } catch (error) {
      console.error('Los datos locales de demo están dañados; se restauraron los datos de ejemplo.', error);
      localStorage.removeItem(DATA_KEY);
      return createInitialData();
    }
  }

  let data = loadData();

  function saveData() {
    localStorage.setItem(DATA_KEY, JSON.stringify(data));
  }

  function medicationDto(medication) {
    return {
      ...medication,
      estadoStock: medication.stock === 0 ? 'agotado' : medication.stock <= medication.stockMinimo ? 'bajo' : 'ok',
      esActivo: medication.esActivo !== false
    };
  }

  function jsonResponse(body, status) {
    return new Response(JSON.stringify(body), {
      status: status || 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    });
  }

  function getDashboard() {
    const activeSales = data.sales.filter(sale => sale.estado === 'activa');
    const today = new Date().toISOString().slice(0, 10);
    const yesterday = isoDate(-1);
    const inventory = data.medications.filter(medication => medication.esActivo !== false);
    const alertasStock = inventory
      .filter(medication => medication.stock <= medication.stockMinimo)
      .map(medication => ({
        nombre: medication.nombre,
        codigo: medication.codigo,
        stock: medication.stock,
        stockMinimo: medication.stockMinimo,
        estado: medication.stock === 0 ? 'agotado' : 'bajo'
      }));
    const alertasVencimiento = inventory
      .filter(medication => medication.fechaCaducidad &&
        Math.ceil((new Date(medication.fechaCaducidad) - new Date()) / 86400000) <= medication.alertaVencimientoDias)
      .map(medication => ({
        nombre: medication.nombre,
        codigo: medication.codigo,
        fechaCaducidad: medication.fechaCaducidad,
        diasParaVencer: Math.ceil((new Date(medication.fechaCaducidad) - new Date()) / 86400000)
      }));

    return {
      ventasHoy: activeSales.filter(sale => sale.creadoEn.slice(0, 10) === today).reduce((sum, sale) => sum + sale.total, 0),
      ventasAyer: activeSales.filter(sale => sale.creadoEn.slice(0, 10) === yesterday).reduce((sum, sale) => sum + sale.total, 0),
      productosBajoStock: alertasStock.length,
      productosProximosAVencer: alertasVencimiento.length,
      alertasStock,
      alertasVencimiento,
      ventasRecientes: activeSales.slice().sort((a, b) => b.creadoEn.localeCompare(a.creadoEn)).slice(0, 5)
        .map(sale => ({ numeroCorrelativo: sale.numeroCorrelativo, total: sale.total, creadoEn: sale.creadoEn }))
    };
  }

  function getSales(url) {
    const from = url.searchParams.get('desde');
    const until = url.searchParams.get('hasta');
    return data.sales.filter(sale => {
      if (sale.estado !== 'activa') return false;
      const date = sale.creadoEn.slice(0, 10);
      return (!from || date >= from) && (!until || date <= until);
    });
  }

  function handleRequest(url, init) {
    const path = url.pathname.replace(/^\/api\/?/i, '').replace(/\/+$/, '');
    const parts = path.split('/').filter(Boolean);
    const method = (init.method || 'GET').toUpperCase();
    const body = init.body ? JSON.parse(init.body) : {};

    if (path.toLowerCase() === 'auth/login') {
      return jsonResponse({ mensaje: 'La API local no está disponible.' }, 503);
    }

    if (parts[0]?.toLowerCase() === 'dashboard') {
      if (parts[1]?.toLowerCase() === 'ventas-por-dia') {
        const days = Math.min(Math.max(Number(url.searchParams.get('dias')) || 7, 1), 365);
        const start = new Date();
        start.setHours(0, 0, 0, 0);
        start.setDate(start.getDate() - days + 1);
        const buckets = Array.from({ length: days }, (_, index) => {
          const date = new Date(start);
          date.setDate(start.getDate() + index);
          const dateKey = date.toISOString().slice(0, 10);
          const total = data.sales
            .filter(sale => sale.estado === 'activa' && sale.creadoEn.slice(0, 10) === dateKey)
            .reduce((sum, sale) => sum + sale.total, 0);
          return {
            fecha: dateKey,
            label: new Intl.DateTimeFormat('es-CO', { weekday: 'short' }).format(date),
            total
          };
        });
        return jsonResponse(buckets);
      }

      if (parts[1]?.toLowerCase() === 'estadisticas') {
        const sales = getSales(url);
        const total = sales.reduce((sum, sale) => sum + sale.total, 0);
        const soldProducts = {};
        sales.forEach(sale => sale.detalles.forEach(detail => {
          const item = soldProducts[detail.medicamentoCodigo] ||
            (soldProducts[detail.medicamentoCodigo] = { nombre: detail.medicamentoNombre, codigo: detail.medicamentoCodigo, cantidadVendida: 0, totalGenerado: 0 });
          item.cantidadVendida += detail.cantidad;
          item.totalGenerado += detail.subtotal;
        }));
        return jsonResponse({
          ventasTotales: total,
          promedioPorVenta: sales.length ? total / sales.length : 0,
          totalTransacciones: sales.length,
          masMedVendidos: Object.values(soldProducts).sort((a, b) => b.cantidadVendida - a.cantidadVendida).slice(0, 10)
        });
      }

      return jsonResponse(getDashboard());
    }

    if (parts[0]?.toLowerCase() === 'medicamentos') {
      const id = Number(parts[1]);
      if (parts[2]?.toLowerCase() === 'movimientos' && method === 'GET') {
        return jsonResponse(data.movements.filter(movement => movement.medicamentoId === id));
      }
      if (parts[2]?.toLowerCase() === 'stock' && method === 'POST') {
        const medication = data.medications.find(item => item.id === id && item.esActivo !== false);
        if (!medication) return jsonResponse({ mensaje: 'Medicamento no encontrado.' }, 404);
        const quantity = Number(body.cantidad);
        const previous = medication.stock;
        if (!Number.isInteger(quantity) || quantity <= 0) return jsonResponse({ mensaje: 'La cantidad debe ser mayor a 0.' }, 400);
        if (body.tipo === 'entrada') medication.stock += quantity;
        else if (body.tipo === 'baja' && medication.stock >= quantity) medication.stock -= quantity;
        else if (body.tipo === 'ajuste') medication.stock = quantity;
        else return jsonResponse({ mensaje: 'Tipo o cantidad de ajuste inválidos.' }, 400);
        data.movements.push({ medicamentoId: id, tipo: body.tipo, cantidad: quantity, stockAnterior: previous, stockNuevo: medication.stock, motivo: body.motivo || `${body.tipo} manual`, creadoEn: new Date().toISOString(), usuario: 'Demo' });
        saveData();
        return jsonResponse({ mensaje: 'Stock actualizado correctamente.', stockAnterior: previous, stockNuevo: medication.stock });
      }
      if (method === 'GET' && !parts[1]) {
        return jsonResponse(data.medications.filter(item => item.esActivo !== false).map(medicationDto));
      }
      const medication = data.medications.find(item => item.id === id);
      if (method === 'GET') return medication ? jsonResponse(medicationDto(medication)) : jsonResponse({ mensaje: 'Medicamento no encontrado.' }, 404);
      if (method === 'POST' && !parts[1]) {
        if (data.medications.some(item => item.codigo.toLowerCase() === String(body.codigo).toLowerCase())) {
          return jsonResponse({ mensaje: 'Ya existe un medicamento con ese código.' }, 400);
        }
        const created = {
          ...body,
          id: data.nextMedicationId++,
          codigo: String(body.codigo || '').toUpperCase(),
          stock: Number(body.stock) || 0,
          esActivo: true
        };
        data.medications.push(created);
        if (created.stock > 0) data.movements.push({ medicamentoId: created.id, tipo: 'entrada', cantidad: created.stock, stockAnterior: 0, stockNuevo: created.stock, motivo: 'Ingreso inicial de medicamento', creadoEn: new Date().toISOString(), usuario: 'Demo' });
        saveData();
        return jsonResponse({ mensaje: 'Medicamento creado correctamente.', id: created.id });
      }
      if (method === 'PUT' && medication) {
        Object.assign(medication, body);
        saveData();
        return jsonResponse({ mensaje: 'Medicamento actualizado correctamente.' });
      }
      if (method === 'DELETE' && medication) {
        medication.esActivo = false;
        saveData();
        return jsonResponse({ mensaje: 'Medicamento eliminado correctamente.' });
      }
      return jsonResponse({ mensaje: 'Medicamento no encontrado.' }, 404);
    }

    if (parts[0]?.toLowerCase() === 'usuarios') {
      const id = Number(parts[1]);
      if (parts[1]?.toLowerCase() === 'roles' && method === 'GET') {
        return jsonResponse([{ id: 1, nombre: 'Administrador' }, { id: 2, nombre: 'Gerente' }, { id: 3, nombre: 'Empleado' }]);
      }
      if (method === 'GET' && !parts[1]) return jsonResponse(data.users.filter(user => user.esActivo !== false));
      const user = data.users.find(item => item.id === id);
      if (method === 'GET') return user ? jsonResponse(user) : jsonResponse({ mensaje: 'Usuario no encontrado.' }, 404);
      if (method === 'POST' && !parts[1]) {
        if (data.users.some(item => item.email.toLowerCase() === String(body.email).toLowerCase())) {
          return jsonResponse({ mensaje: 'Ya existe un usuario con ese correo.' }, 400);
        }
        const roles = { 1: 'Administrador', 2: 'Gerente', 3: 'Empleado' };
        data.users.push({ ...body, id: data.nextUserId++, rol: roles[body.rolId] || 'Empleado', esActivo: body.esActivo !== false, creadoEn: new Date().toISOString() });
        saveData();
        return jsonResponse({ mensaje: 'Usuario creado correctamente.', id: data.nextUserId - 1 });
      }
      if (method === 'PUT' && user) {
        const roles = { 1: 'Administrador', 2: 'Gerente', 3: 'Empleado' };
        Object.assign(user, body, { rol: roles[body.rolId] || user.rol });
        saveData();
        return jsonResponse({ mensaje: 'Usuario actualizado correctamente.' });
      }
      if (method === 'DELETE' && user) {
        user.esActivo = false;
        saveData();
        return jsonResponse({ mensaje: 'Usuario eliminado correctamente.' });
      }
      return jsonResponse({ mensaje: 'Usuario no encontrado.' }, 404);
    }

    if (parts[0]?.toLowerCase() === 'ventas') {
      if (method === 'GET') return jsonResponse(getSales(url));
      const id = Number(parts[1]);
      if (method === 'POST' && !parts[1]) {
        if (!Array.isArray(body.detalles) || !body.detalles.length) {
          return jsonResponse({ mensaje: 'La factura debe tener al menos un producto.' }, 400);
        }
        const details = [];
        for (const item of body.detalles) {
          const medication = data.medications.find(entry => entry.id === Number(item.medicamentoId) && entry.esActivo !== false);
          if (!medication) return jsonResponse({ mensaje: `Medicamento ID ${item.medicamentoId} no encontrado.` }, 400);
          if (medication.stock < Number(item.cantidad)) {
            return jsonResponse({ mensaje: `Stock insuficiente para ${medication.nombre}. Disponible: ${medication.stock}` }, 400);
          }
          details.push({
            medicamentoNombre: medication.nombre,
            medicamentoCodigo: medication.codigo,
            cantidad: Number(item.cantidad),
            precioUnitario: medication.precioVenta,
            subtotal: medication.precioVenta * Number(item.cantidad)
          });
        }
        const total = details.reduce((sum, detail) => sum + detail.subtotal, 0);
        if (Number(body.efectivoRecibido) < total) return jsonResponse({ mensaje: 'Efectivo insuficiente para cubrir el total.' }, 400);
        details.forEach(detail => {
          const medication = data.medications.find(entry => entry.codigo === detail.medicamentoCodigo);
          const previous = medication.stock;
          medication.stock -= detail.cantidad;
          data.movements.push({ medicamentoId: medication.id, tipo: 'venta', cantidad: detail.cantidad, stockAnterior: previous, stockNuevo: medication.stock, motivo: `Venta F-${String(data.nextSaleId).padStart(5, '0')}`, creadoEn: new Date().toISOString(), usuario: 'Demo' });
        });
        const correlativo = `F-${String(data.nextSaleId).padStart(5, '0')}`;
        data.sales.push({
          id: data.nextSaleId++,
          numeroCorrelativo: correlativo,
          estado: 'activa',
          usuarioNombre: 'Demo',
          subtotal: total,
          total,
          efectivoRecibido: Number(body.efectivoRecibido),
          cambio: Number(body.efectivoRecibido) - total,
          notas: body.notas || null,
          creadoEn: new Date().toISOString(),
          detalles: details
        });
        saveData();
        return jsonResponse({ mensaje: 'Venta registrada correctamente.', correlativo, total, cambio: Number(body.efectivoRecibido) - total });
      }
      if (method === 'PUT' && parts[2]?.toLowerCase() === 'anular') {
        const sale = data.sales.find(item => item.id === id);
        if (!sale) return jsonResponse({ mensaje: 'Factura no encontrada.' }, 404);
        if (sale.estado === 'anulada') return jsonResponse({ mensaje: 'La factura ya está anulada.' }, 400);
        sale.detalles.forEach(detail => {
          const medication = data.medications.find(item => item.codigo === detail.medicamentoCodigo);
          if (!medication) return;
          const previous = medication.stock;
          medication.stock += detail.cantidad;
          data.movements.push({ medicamentoId: medication.id, tipo: 'ajuste', cantidad: detail.cantidad, stockAnterior: previous, stockNuevo: medication.stock, motivo: `Anulación factura ${sale.numeroCorrelativo}`, creadoEn: new Date().toISOString(), usuario: 'Demo' });
        });
        sale.estado = 'anulada';
        sale.notas = body || sale.notas;
        saveData();
        return jsonResponse({ mensaje: 'Factura anulada correctamente.' });
      }
    }

    return jsonResponse({ mensaje: 'Ruta no disponible en el modo demo.' }, 404);
  }

  window.fetch = async function (input, init) {
    const requestUrl = typeof input === 'string' ? input : input.url;
    const url = new URL(requestUrl, window.location.href);
    if (!localApiHost(url.hostname) || !url.pathname.toLowerCase().startsWith('/api/')) {
      return nativeFetch(input, init);
    }

    const isLogin = /\/api\/auth\/login\/?$/i.test(url.pathname);
    if (sessionStorage.getItem(OFFLINE_FLAG) === '1') {
      return isLogin
        ? jsonResponse({ mensaje: 'La API local no está disponible.' }, 503)
        : handleRequest(url, init || {});
    }

    try {
      const response = await nativeFetch(input, init);
      if (response.status < 500) return response;
      sessionStorage.setItem(OFFLINE_FLAG, '1');
      return isLogin
        ? jsonResponse({ mensaje: 'La API local no está disponible.' }, 503)
        : handleRequest(url, init || {});
    } catch (error) {
      sessionStorage.setItem(OFFLINE_FLAG, '1');
      if (!isLogin) return handleRequest(url, init || {});
      return jsonResponse({ mensaje: 'La API local no está disponible.' }, 503);
    }
  };

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || link.target === '_blank') return;
    const url = new URL(link.href, window.location.href);
    if (url.origin !== window.location.origin || !/\.html$/i.test(url.pathname)) return;
    url.searchParams.set('demo', '1');
    link.href = url.pathname.split('/').pop() + url.search + url.hash;
  }, true);

  function removeDemoNotice() {
    document.getElementById('demoModeNotice')?.remove();
  }

  window.addEventListener('storage', event => {
    if (event.key === NOTICE_DISMISSED_KEY && event.newValue === '1') {
      removeDemoNotice();
    }
  });

  document.addEventListener('DOMContentLoaded', () => {
    if (localStorage.getItem(NOTICE_DISMISSED_KEY) !== '1') {
      const badge = document.createElement('div');
      badge.id = 'demoModeNotice';
      badge.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:10000;display:flex;align-items:center;gap:8px;padding:8px 10px 8px 12px;border-radius:999px;background:#FEF3C7;color:#92400E;font:600 12px/1.2 Inter,system-ui,sans-serif;box-shadow:0 2px 8px #0002';
      const message = document.createElement('span');
      message.textContent = 'Modo demo local · datos guardados en este navegador';
      const closeButton = document.createElement('button');
      closeButton.type = 'button';
      closeButton.setAttribute('aria-label', 'Cerrar aviso de modo demo');
      closeButton.title = 'Cerrar aviso';
      closeButton.textContent = '×';
      closeButton.style.cssText = 'border:0;background:transparent;color:inherit;font:700 18px/1 system-ui,sans-serif;cursor:pointer;padding:0 2px';
      closeButton.addEventListener('click', () => {
        localStorage.setItem(NOTICE_DISMISSED_KEY, '1');
        removeDemoNotice();
      });
      badge.append(message, closeButton);
      document.body.appendChild(badge);
    }

    if (window.location.pathname.toLowerCase().endsWith('/login.html')) {
      const notice = document.getElementById('demoCredentials');
      const email = document.getElementById('email');
      const password = document.getElementById('password');
      if (notice) notice.style.display = 'block';
      if (email) email.value = DEMO_EMAIL;
      if (password) password.value = DEMO_PASSWORD;
    }
  });
})();
