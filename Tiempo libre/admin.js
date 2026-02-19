// Verificar que sea admin
const isAdmin = localStorage.getItem('isAdmin') === 'true';
if (!isAdmin) {
    alert('Acceso denegado. Solo administradores.');
    window.location.href = 'index.html';
}

// Obtener nombre de admin
const adminName = localStorage.getItem('userName') || 'Admin';
document.getElementById('adminName').textContent = adminName;

// Logout
document.getElementById('logoutBtn').addEventListener('click', function() {
    if (confirm('¿Seguro que quieres cerrar sesión?')) {
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('userName');
        localStorage.removeItem('userEmail');
        localStorage.removeItem('isAdmin');
        window.location.href = 'index.html';
    }
});

// Función para obtener TODOS los deberes de TODOS los usuarios
function obtenerTodosLosDeberes() {
    const todosLosDeberes = [];
    
    // Recorrer todas las claves del localStorage
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        
        // Buscar claves que contengan historial de deberes
        if (key === 'historialDeberes') {
            try {
                const deberes = JSON.parse(localStorage.getItem(key));
                if (Array.isArray(deberes)) {
                    deberes.forEach(deber => {
                        todosLosDeberes.push({
                            ...deber,
                            usuario: 'Usuario General'
                        });
                    });
                }
            } catch (e) {
                console.error('Error al parsear deberes:', e);
            }
        }
    }
    
    // Ordenar por fecha (más recientes primero)
    todosLosDeberes.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
    
    return todosLosDeberes;
}

// Función para formatear fecha
function formatearFecha(fecha) {
    const ahora = new Date();
    const deberFecha = new Date(fecha);
    const diferencia = ahora - deberFecha;
    const minutos = Math.floor(diferencia / 60000);
    const horas = Math.floor(diferencia / 3600000);
    const dias = Math.floor(diferencia / 86400000);
    
    if (minutos < 1) return 'Hace un momento';
    if (minutos < 60) return `Hace ${minutos} minuto${minutos > 1 ? 's' : ''}`;
    if (horas < 24) return `Hace ${horas} hora${horas > 1 ? 's' : ''}`;
    if (dias < 7) return `Hace ${dias} día${dias > 1 ? 's' : ''}`;
    if (dias < 30) return `Hace ${Math.floor(dias / 7)} semana${Math.floor(dias / 7) > 1 ? 's' : ''}`;
    return `Hace ${Math.floor(dias / 30)} mes${Math.floor(dias / 30) > 1 ? 'es' : ''}`;
}

// Función para obtener emoji de materia
function getMateriaEmoji(materia) {
    const emojis = {
        'matematicas': '📐',
        'fisica': '⚛️',
        'quimica': '🧪',
        'lengua': '📚',
        'ingles': '🇬🇧',
        'historia': '📜',
        'otras': '📝'
    };
    return emojis[materia] || '📝';
}

// Función para actualizar estadísticas
function actualizarEstadisticasAdmin() {
    const deberes = obtenerTodosLosDeberes();
    
    const total = deberes.length;
    const pendientes = deberes.filter(d => d.estado === 'pendiente').length;
    const enProceso = deberes.filter(d => d.estado === 'en_proceso').length;
    const completados = deberes.filter(d => d.estado === 'completado').length;
    
    document.getElementById('totalDeberes').textContent = total;
    document.getElementById('pendientes').textContent = pendientes;
    document.getElementById('enProceso').textContent = enProceso;
    document.getElementById('completados').textContent = completados;
}

// Variable global para el filtro actual
let filtroActual = 'todos';

// Función para cargar deberes en el panel admin
function cargarDeberesAdmin(filtro = 'todos') {
    const deberes = obtenerTodosLosDeberes();
    const lista = document.getElementById('adminDeberesList');
    
    // Filtrar deberes
    let deberesFiltrados = deberes;
    if (filtro !== 'todos') {
        deberesFiltrados = deberes.filter(d => d.estado === filtro);
    }
    
    if (deberesFiltrados.length === 0) {
        lista.innerHTML = `
            <div style="text-align: center; padding: 60px; color: var(--gray-text);">
                <i class="fas fa-inbox" style="font-size: 80px; margin-bottom: 20px; display: block; opacity: 0.3;"></i>
                <p style="font-size: 1.3rem;">No hay deberes ${filtro !== 'todos' ? 'con este estado' : 'registrados'}</p>
            </div>
        `;
        return;
    }
    
    lista.innerHTML = '';
    
    deberesFiltrados.forEach(deber => {
        const card = document.createElement('div');
        card.className = 'admin-deber-card';
        card.setAttribute('data-estado', deber.estado);
        
        const estadoInfo = {
            'pendiente': { color: '#ffaa00', icon: 'fa-clock', texto: 'Pendiente' },
            'en_proceso': { color: '#00d4ff', icon: 'fa-spinner', texto: 'En Proceso' },
            'completado': { color: '#00ff88', icon: 'fa-check-circle', texto: 'Completado' }
        };
        
        const info = estadoInfo[deber.estado] || estadoInfo['pendiente'];
        
        const urgenciaColor = {
            'baja': '#00ff88',
            'media': '#ffaa00',
            'alta': '#ff4444'
        };
        
        card.innerHTML = `
            <div class="admin-deber-header">
                <div class="admin-deber-materia">
                    <span class="materia-emoji">${getMateriaEmoji(deber.materia)}</span>
                    <h3>${deber.materiaTexto}</h3>
                </div>
                <div class="admin-deber-estado" style="background: ${info.color}20; color: ${info.color}; border: 2px solid ${info.color};">
                    <i class="fas ${info.icon}"></i> ${info.texto}
                </div>
            </div>
            <div class="admin-deber-info">
                <p class="deber-descripcion">${deber.descripcion.substring(0, 100)}${deber.descripcion.length > 100 ? '...' : ''}</p>
                <div class="deber-meta">
                    <span><i class="fas fa-user"></i> ${deber.usuario}</span>
                    <span><i class="fas fa-calendar"></i> ${formatearFecha(deber.fecha)}</span>
                    <span style="color: ${urgenciaColor[deber.urgencia]}">
                        <i class="fas fa-exclamation-circle"></i> ${deber.urgencia.charAt(0).toUpperCase() + deber.urgencia.slice(1)}
                    </span>
                    ${deber.imagenes && deber.imagenes.length > 0 ? `<span><i class="fas fa-image"></i> ${deber.imagenes.length} imagen${deber.imagenes.length > 1 ? 'es' : ''}</span>` : ''}
                </div>
            </div>
            <div class="admin-deber-actions">
                <button class="admin-btn view-btn" onclick="verDeberAdmin(${deber.id})">
                    <i class="fas fa-eye"></i> Ver Detalles
                </button>
                <button class="admin-btn edit-btn" onclick="cambiarEstadoDeber(${deber.id})">
                    <i class="fas fa-edit"></i> Cambiar Estado
                </button>
            </div>
        `;
        
        lista.appendChild(card);
    });
}

// Función para ver detalles del deber
function verDeberAdmin(deberId) {
    const deberes = obtenerTodosLosDeberes();
    const deber = deberes.find(d => d.id === deberId);
    
    if (!deber) return;
    
    const modal = document.getElementById('modalAdminDeber');
    const content = document.getElementById('adminDeberContent');
    
    let imagenesHTML = '';
    if (deber.imagenes && deber.imagenes.length > 0) {
        imagenesHTML = '<div class="detalle-imagenes">';
        deber.imagenes.forEach(img => {
            imagenesHTML += `
                <div class="detalle-imagen">
                    <img src="${img.data}" alt="${img.name}" onclick="window.open(this.src)" style="cursor: pointer;">
                    <p>${img.name}</p>
                </div>
            `;
        });
        imagenesHTML += '</div>';
    }
    
    const urgenciaColor = {
        'baja': '#00ff88',
        'media': '#ffaa00',
        'alta': '#ff4444'
    };
    
    const estadoInfo = {
        'pendiente': { color: '#ffaa00', texto: 'Pendiente' },
        'en_proceso': { color: '#00d4ff', texto: 'En Proceso' },
        'completado': { color: '#00ff88', texto: 'Completado' }
    };
    
    const info = estadoInfo[deber.estado] || estadoInfo['pendiente'];
    
    content.innerHTML = `
        <div class="admin-deber-detalle">
            <div class="modal-header">
                <i class="fas fa-clipboard-list"></i>
                <h2>${getMateriaEmoji(deber.materia)} ${deber.materiaTexto}</h2>
            </div>
            
            <div class="detalle-info">
                <p><strong>Usuario:</strong> ${deber.usuario}</p>
                <p><strong>Estado:</strong> <span style="color: ${info.color}">${info.texto}</span></p>
                <p><strong>Urgencia:</strong> <span style="color: ${urgenciaColor[deber.urgencia]}">${deber.urgencia.charAt(0).toUpperCase() + deber.urgencia.slice(1)}</span></p>
                <p><strong>Fecha de solicitud:</strong> ${formatearFecha(deber.fecha)}</p>
                <p><strong>ID del deber:</strong> #${deber.id}</p>
            </div>
            
            <div class="detalle-descripcion">
                <h4>Descripción del Deber:</h4>
                <p>${deber.descripcion}</p>
            </div>
            
            ${imagenesHTML}
            
            <div class="admin-estado-selector">
                <h4>Cambiar Estado:</h4>
                <div class="estado-buttons">
                    <button class="estado-btn ${deber.estado === 'pendiente' ? 'active' : ''}" onclick="actualizarEstadoDeber(${deber.id}, 'pendiente')" style="border-color: #ffaa00;">
                        <i class="fas fa-clock"></i> Pendiente
                    </button>
                    <button class="estado-btn ${deber.estado === 'en_proceso' ? 'active' : ''}" onclick="actualizarEstadoDeber(${deber.id}, 'en_proceso')" style="border-color: #00d4ff;">
                        <i class="fas fa-spinner"></i> En Proceso
                    </button>
                    <button class="estado-btn ${deber.estado === 'completado' ? 'active' : ''}" onclick="mostrarModalCompletar(${deber.id})" style="border-color: #00ff88;">
                        <i class="fas fa-check-circle"></i> Marcar Completado
                    </button>
                </div>
            </div>
            
            ${deber.solucion ? `
                <div class="solucion-section">
                    <h4>Solución Entregada:</h4>
                    ${deber.solucion.texto ? `<div class="solucion-texto"><p>${deber.solucion.texto}</p></div>` : ''}
                    ${deber.solucion.imagenes && deber.solucion.imagenes.length > 0 ? `
                        <div class="detalle-imagenes">
                            ${deber.solucion.imagenes.map(img => `
                                <div class="detalle-imagen">
                                    <img src="${img.data}" alt="${img.name}" onclick="window.open(this.src)" style="cursor: pointer;">
                                    <p>${img.name}</p>
                                </div>
                            `).join('')}
                        </div>
                    ` : ''}
                </div>
            ` : ''}
            
            <div class="admin-notas-section">
                <h4>Notas del Administrador:</h4>
                <textarea id="adminNotas" placeholder="Escribe notas sobre este deber..." rows="4">${deber.notasAdmin || ''}</textarea>
                <button class="admin-btn save-btn" onclick="guardarNotasAdmin(${deber.id})">
                    <i class="fas fa-save"></i> Guardar Notas
                </button>
            </div>
        </div>
    `;
    
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

// Función para actualizar estado del deber
function actualizarEstadoDeber(deberId, nuevoEstado) {
    const historial = JSON.parse(localStorage.getItem('historialDeberes') || '[]');
    const deber = historial.find(d => d.id === deberId);
    
    if (deber) {
        deber.estado = nuevoEstado;
        localStorage.setItem('historialDeberes', JSON.stringify(historial));
        
        // Recargar vista
        cargarDeberesAdmin(filtroActual);
        actualizarEstadisticasAdmin();
        verDeberAdmin(deberId); // Recargar modal
        
        alert('Estado actualizado correctamente');
    }
}

// Variables globales para la solución
let solucionImagenes = [];
let solucionImagenesData = [];

// Función para mostrar modal de completar con solución
function mostrarModalCompletar(deberId) {
    const deberes = obtenerTodosLosDeberes();
    const deber = deberes.find(d => d.id === deberId);
    
    if (!deber) return;
    
    // Crear modal de solución
    const modalSolucion = document.createElement('div');
    modalSolucion.className = 'modal';
    modalSolucion.id = 'modalSolucion';
    modalSolucion.style.display = 'block';
    
    modalSolucion.innerHTML = `
        <div class="modal-content">
            <span class="close" onclick="cerrarModalSolucion()">&times;</span>
            <div class="modal-header">
                <i class="fas fa-check-circle"></i>
                <h2>Completar Deber</h2>
            </div>
            <p style="color: var(--gray-text); margin-bottom: 25px;">Adjunta la solución del deber antes de marcarlo como completado</p>
            
            <form id="formSolucion">
                <div class="form-group">
                    <label for="solucionTexto">
                        <i class="fas fa-edit"></i> Solución en Texto (Opcional)
                    </label>
                    <textarea id="solucionTexto" rows="6" placeholder="Escribe la solución o explicación aquí..."></textarea>
                </div>
                
                <div class="form-group">
                    <label for="solucionImagenes">
                        <i class="fas fa-image"></i> Adjuntar Imágenes de la Solución (Opcional)
                    </label>
                    <div class="file-upload-wrapper" id="solucionUploadWrapper">
                        <input type="file" id="solucionImagenes" accept="image/*" multiple>
                        <label for="solucionImagenes" class="file-upload-label">
                            <i class="fas fa-cloud-upload-alt"></i>
                            <span>Haz clic o arrastra imágenes aquí</span>
                        </label>
                    </div>
                    <div id="solucionPreview" class="image-preview"></div>
                </div>
                
                <button type="submit" class="login-button">
                    <i class="fas fa-check-circle"></i> Marcar como Completado
                </button>
            </form>
        </div>
    `;
    
    document.body.appendChild(modalSolucion);
    
    // Reset variables
    solucionImagenes = [];
    solucionImagenesData = [];
    
    // Configurar upload de imágenes
    const fileInput = document.getElementById('solucionImagenes');
    const uploadWrapper = document.getElementById('solucionUploadWrapper');
    const preview = document.getElementById('solucionPreview');
    
    fileInput.addEventListener('change', function(e) {
        handleSolucionFiles(e.target.files, preview);
    });
    
    uploadWrapper.addEventListener('dragover', function(e) {
        e.preventDefault();
        this.classList.add('dragover');
    });
    
    uploadWrapper.addEventListener('dragleave', function(e) {
        e.preventDefault();
        this.classList.remove('dragover');
    });
    
    uploadWrapper.addEventListener('drop', function(e) {
        e.preventDefault();
        this.classList.remove('dragover');
        handleSolucionFiles(e.dataTransfer.files, preview);
    });
    
    // Manejar submit del formulario
    document.getElementById('formSolucion').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const texto = document.getElementById('solucionTexto').value.trim();
        
        if (!texto && solucionImagenesData.length === 0) {
            alert('Debes proporcionar al menos una solución en texto o imagen');
            return;
        }
        
        completarDeberConSolucion(deberId, texto, solucionImagenesData);
    });
}

// Función para manejar archivos de solución
function handleSolucionFiles(files, preview) {
    Array.from(files).forEach(file => {
        if (file.type.startsWith('image/')) {
            solucionImagenes.push(file);
            displaySolucionPreview(file, preview);
        } else {
            alert('Por favor, selecciona solo archivos de imagen.');
        }
    });
}

// Función para mostrar preview de solución
function displaySolucionPreview(file, preview) {
    const reader = new FileReader();
    
    reader.onload = function(e) {
        const dataUrl = e.target.result;
        solucionImagenesData.push({
            name: file.name,
            data: dataUrl
        });
        
        const previewItem = document.createElement('div');
        previewItem.className = 'preview-item';
        
        const img = document.createElement('img');
        img.src = dataUrl;
        
        const removeBtn = document.createElement('button');
        removeBtn.className = 'remove-image';
        removeBtn.innerHTML = '<i class="fas fa-times"></i>';
        removeBtn.onclick = function() {
            const index = solucionImagenes.indexOf(file);
            if (index > -1) {
                solucionImagenes.splice(index, 1);
                solucionImagenesData.splice(index, 1);
            }
            previewItem.remove();
        };
        
        const imageName = document.createElement('div');
        imageName.className = 'image-name';
        imageName.textContent = file.name;
        
        previewItem.appendChild(img);
        previewItem.appendChild(removeBtn);
        previewItem.appendChild(imageName);
        preview.appendChild(previewItem);
    };
    
    reader.readAsDataURL(file);
}

// Función para completar deber con solución
function completarDeberConSolucion(deberId, texto, imagenes) {
    const historial = JSON.parse(localStorage.getItem('historialDeberes') || '[]');
    const deber = historial.find(d => d.id === deberId);
    
    if (deber) {
        deber.estado = 'completado';
        deber.solucion = {
            texto: texto,
            imagenes: imagenes,
            fechaCompletado: new Date().toISOString()
        };
        
        localStorage.setItem('historialDeberes', JSON.stringify(historial));
        
        // Cerrar modales
        cerrarModalSolucion();
        document.getElementById('modalAdminDeber').style.display = 'none';
        document.body.style.overflow = 'auto';
        
        // Recargar vista
        cargarDeberesAdmin(filtroActual);
        actualizarEstadisticasAdmin();
        
        alert('¡Deber marcado como completado con solución! 🎉');
    }
}

// Función para cerrar modal de solución
function cerrarModalSolucion() {
    const modal = document.getElementById('modalSolucion');
    if (modal) {
        modal.remove();
    }
    solucionImagenes = [];
    solucionImagenesData = [];
}

// Función para cambiar estado (desde la lista)
function cambiarEstadoDeber(deberId) {
    verDeberAdmin(deberId);
}

// Función para guardar notas del admin
function guardarNotasAdmin(deberId) {
    const notas = document.getElementById('adminNotas').value;
    const historial = JSON.parse(localStorage.getItem('historialDeberes') || '[]');
    const deber = historial.find(d => d.id === deberId);
    
    if (deber) {
        deber.notasAdmin = notas;
        localStorage.setItem('historialDeberes', JSON.stringify(historial));
        alert('Notas guardadas correctamente');
    }
}

// Cerrar modal
document.getElementById('closeAdminModal').addEventListener('click', function() {
    document.getElementById('modalAdminDeber').style.display = 'none';
    document.body.style.overflow = 'auto';
});

// Cerrar modal al hacer clic fuera
window.addEventListener('click', function(event) {
    const modal = document.getElementById('modalAdminDeber');
    if (event.target === modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
});

// Filtros
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        
        filtroActual = this.getAttribute('data-filter');
        cargarDeberesAdmin(filtroActual);
    });
});

// Cargar al inicio
actualizarEstadisticasAdmin();
cargarDeberesAdmin();

// Actualizar cada 30 segundos
setInterval(() => {
    actualizarEstadisticasAdmin();
    cargarDeberesAdmin(filtroActual);
}, 30000);
