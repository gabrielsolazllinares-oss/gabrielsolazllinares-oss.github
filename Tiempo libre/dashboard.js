// Obtener nombre de usuario del localStorage
const userName = localStorage.getItem('userName') || 'Usuario';
document.getElementById('userName').textContent = userName;

// Logout
document.getElementById('logoutBtn').addEventListener('click', function() {
    if (confirm('¿Seguro que quieres cerrar sesión?')) {
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('userName');
        window.location.href = 'index.html';
    }
});

// Modales
const modales = {
    encargar: document.getElementById('modalEncargar'),
    suscripciones: document.getElementById('modalSuscripciones'),
    historial: document.getElementById('modalHistorial')
};

// Abrir modales desde las tarjetas
document.getElementById('encargarDeber').addEventListener('click', function() {
    modales.encargar.style.display = 'block';
    document.body.style.overflow = 'hidden';
});

document.getElementById('suscripciones').addEventListener('click', function() {
    modales.suscripciones.style.display = 'block';
    document.body.style.overflow = 'hidden';
});

document.getElementById('historial').addEventListener('click', function() {
    cargarHistorial();
    modales.historial.style.display = 'block';
    document.body.style.overflow = 'hidden';
});

// Cerrar modales
document.querySelectorAll('.close').forEach(closeBtn => {
    closeBtn.addEventListener('click', function() {
        const modalId = this.getAttribute('data-modal');
        document.getElementById(modalId).style.display = 'none';
        document.body.style.overflow = 'auto';
    });
});

// Cerrar modal al hacer clic fuera
window.addEventListener('click', function(event) {
    Object.values(modales).forEach(modal => {
        if (event.target === modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    });
});

// Cerrar con ESC
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        Object.values(modales).forEach(modal => {
            if (modal.style.display === 'block') {
                modal.style.display = 'none';
                document.body.style.overflow = 'auto';
            }
        });
    }
});

// Formulario de encargar deber
const imageFiles = [];
const imageDataUrls = []; // Para guardar las imágenes en base64

// Manejo de archivos de imagen
const fileInput = document.getElementById('imagenDeber');
const fileUploadWrapper = document.querySelector('.file-upload-wrapper');
const imagePreview = document.getElementById('imagePreview');

fileInput.addEventListener('change', function(e) {
    handleFiles(e.target.files);
});

// Drag and drop
fileUploadWrapper.addEventListener('dragover', function(e) {
    e.preventDefault();
    this.classList.add('dragover');
});

fileUploadWrapper.addEventListener('dragleave', function(e) {
    e.preventDefault();
    this.classList.remove('dragover');
});

fileUploadWrapper.addEventListener('drop', function(e) {
    e.preventDefault();
    this.classList.remove('dragover');
    
    const files = e.dataTransfer.files;
    handleFiles(files);
});

function handleFiles(files) {
    Array.from(files).forEach(file => {
        if (file.type.startsWith('image/')) {
            imageFiles.push(file);
            displayImagePreview(file);
        } else {
            alert('Por favor, selecciona solo archivos de imagen.');
        }
    });
}

function displayImagePreview(file) {
    const reader = new FileReader();
    
    reader.onload = function(e) {
        const dataUrl = e.target.result;
        imageDataUrls.push({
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
            const index = imageFiles.indexOf(file);
            if (index > -1) {
                imageFiles.splice(index, 1);
                imageDataUrls.splice(index, 1);
            }
            previewItem.remove();
        };
        
        const imageName = document.createElement('div');
        imageName.className = 'image-name';
        imageName.textContent = file.name;
        
        previewItem.appendChild(img);
        previewItem.appendChild(removeBtn);
        previewItem.appendChild(imageName);
        imagePreview.appendChild(previewItem);
    };
    
    reader.readAsDataURL(file);
}

// Función para obtener el historial
function getHistorial() {
    const historial = localStorage.getItem('historialDeberes');
    return historial ? JSON.parse(historial) : [];
}

// Función para guardar en el historial
function guardarEnHistorial(deber) {
    const historial = getHistorial();
    historial.unshift(deber); // Agregar al inicio
    localStorage.setItem('historialDeberes', JSON.stringify(historial));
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

document.getElementById('deberForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const materia = document.getElementById('materia').value;
    const materiaTexto = document.getElementById('materia').options[document.getElementById('materia').selectedIndex].text;
    const descripcion = document.getElementById('descripcion').value;
    const urgencia = document.getElementById('urgencia').value;
    
    // Crear objeto del deber
    const nuevoDeber = {
        id: Date.now(),
        materia: materia,
        materiaTexto: materiaTexto,
        descripcion: descripcion,
        urgencia: urgencia,
        imagenes: imageDataUrls.slice(), // Copiar array de imágenes
        fecha: new Date().toISOString(),
        estado: 'pendiente' // pendiente, en_proceso, completado
    };
    
    // Guardar en historial
    guardarEnHistorial(nuevoDeber);
    
    // Actualizar estadísticas
    actualizarEstadisticas();
    
    console.log('Nuevo deber guardado:', nuevoDeber);
    
    // Mostrar mensaje
    if (imageFiles.length > 0) {
        alert(`¡Solicitud enviada con ${imageFiles.length} imagen(es)! Te contactaremos pronto.`);
    } else {
        alert('¡Solicitud enviada! Te contactaremos pronto para ayudarte con tu deber.');
    }
    
    // Limpiar formulario e imágenes
    modales.encargar.style.display = 'none';
    document.body.style.overflow = 'auto';
    this.reset();
    imagePreview.innerHTML = '';
    imageFiles.length = 0;
    imageDataUrls.length = 0;
});

// Botones de planes
document.querySelectorAll('.plan-button:not(.active-plan)').forEach(btn => {
    btn.addEventListener('click', function(e) {
        e.stopPropagation();
        alert('Redirigiendo al proceso de pago...');
    });
});

// Función para cargar el historial dinámicamente
function cargarHistorial() {
    const historial = getHistorial();
    const historialList = document.querySelector('.historial-list');
    
    if (historial.length === 0) {
        historialList.innerHTML = `
            <div style="text-align: center; padding: 40px; color: var(--gray-text);">
                <i class="fas fa-inbox" style="font-size: 60px; margin-bottom: 20px; display: block;"></i>
                <p style="font-size: 1.2rem;">No tienes deberes en tu historial aún</p>
                <p>¡Encarga tu primer deber para empezar!</p>
            </div>
        `;
        return;
    }
    
    historialList.innerHTML = '';
    
    historial.forEach(deber => {
        const item = document.createElement('div');
        item.className = 'historial-item';
        
        const estadoClass = deber.estado === 'completado' ? 'completed' : 'pending';
        const estadoIcon = deber.estado === 'completado' ? 'fa-check-circle' : 'fa-clock';
        const estadoTexto = deber.estado === 'completado' ? 'Completado' : 'En proceso';
        
        item.innerHTML = `
            <div class="historial-icon ${estadoClass}">
                <i class="fas ${estadoIcon}"></i>
            </div>
            <div class="historial-info">
                <h4>${getMateriaEmoji(deber.materia)} ${deber.materiaTexto}</h4>
                <p>${estadoTexto} ${formatearFecha(deber.fecha)}</p>
            </div>
            <button class="view-btn" data-id="${deber.id}">Ver</button>
        `;
        
        historialList.appendChild(item);
    });
    
    // Agregar eventos a los botones de ver
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const deberId = parseInt(this.getAttribute('data-id'));
            mostrarDetallesDeber(deberId);
        });
    });
}

// Función para mostrar detalles del deber
function mostrarDetallesDeber(deberId) {
    const historial = getHistorial();
    const deber = historial.find(d => d.id === deberId);
    
    if (!deber) return;
    
    let imagenesHTML = '';
    if (deber.imagenes && deber.imagenes.length > 0) {
        imagenesHTML = '<div class="detalle-imagenes"><h4>Imágenes del Deber:</h4>';
        deber.imagenes.forEach(img => {
            imagenesHTML += `
                <div class="detalle-imagen">
                    <img src="${img.data}" alt="${img.name}">
                    <p>${img.name}</p>
                </div>
            `;
        });
        imagenesHTML += '</div>';
    }
    
    // Sección de solución si está completado
    let solucionHTML = '';
    if (deber.estado === 'completado' && deber.solucion) {
        solucionHTML = '<div class="solucion-entregada">';
        solucionHTML += '<h3><i class="fas fa-check-circle"></i> Solución Entregada</h3>';
        
        if (deber.solucion.texto) {
            solucionHTML += `
                <div class="solucion-texto-box">
                    <h4><i class="fas fa-file-alt"></i> Explicación:</h4>
                    <p>${deber.solucion.texto}</p>
                </div>
            `;
        }
        
        if (deber.solucion.imagenes && deber.solucion.imagenes.length > 0) {
            solucionHTML += '<div class="solucion-imagenes"><h4><i class="fas fa-images"></i> Imágenes de la Solución:</h4><div class="detalle-imagenes">';
            deber.solucion.imagenes.forEach(img => {
                solucionHTML += `
                    <div class="detalle-imagen solucion-imagen">
                        <img src="${img.data}" alt="${img.name}" onclick="window.open(this.src)" style="cursor: pointer;">
                        <p>${img.name}</p>
                    </div>
                `;
            });
            solucionHTML += '</div></div>';
        }
        
        solucionHTML += '</div>';
    }
    
    const urgenciaColor = {
        'baja': '#00ff88',
        'media': '#ffaa00',
        'alta': '#ff4444'
    };
    
    const detalleHTML = `
        <div class="deber-detalle">
            <h3>${getMateriaEmoji(deber.materia)} ${deber.materiaTexto}</h3>
            <div class="detalle-info">
                <p><strong>Estado:</strong> <span style="color: ${deber.estado === 'completado' ? '#00ff88' : '#ffaa00'}">${deber.estado === 'completado' ? 'Completado ✓' : 'En proceso'}</span></p>
                <p><strong>Urgencia:</strong> <span style="color: ${urgenciaColor[deber.urgencia]}">${deber.urgencia.charAt(0).toUpperCase() + deber.urgencia.slice(1)}</span></p>
                <p><strong>Fecha:</strong> ${formatearFecha(deber.fecha)}</p>
                ${deber.solucion && deber.solucion.fechaCompletado ? `<p><strong>Completado:</strong> ${formatearFecha(deber.solucion.fechaCompletado)}</p>` : ''}
            </div>
            <div class="detalle-descripcion">
                <h4>Descripción:</h4>
                <p>${deber.descripcion}</p>
            </div>
            ${imagenesHTML}
            ${solucionHTML}
            <div class="detalle-acciones">
                ${deber.estado === 'pendiente' ? '<button class="action-btn completar-btn" onclick="marcarCompletado(' + deber.id + ')"><i class="fas fa-check"></i> Marcar como Completado</button>' : ''}
                <button class="action-btn eliminar-btn" onclick="eliminarDeber(${deber.id})"><i class="fas fa-trash"></i> Eliminar</button>
            </div>
        </div>
    `;
    
    // Crear modal temporal para detalles
    const detalleModal = document.createElement('div');
    detalleModal.className = 'modal';
    detalleModal.style.display = 'block';
    detalleModal.innerHTML = `
        <div class="modal-content modal-large">
            <span class="close" onclick="this.parentElement.parentElement.remove(); document.body.style.overflow='auto'">&times;</span>
            ${detalleHTML}
        </div>
    `;
    
    document.body.appendChild(detalleModal);
}

// Función para marcar como completado
function marcarCompletado(deberId) {
    const historial = getHistorial();
    const deber = historial.find(d => d.id === deberId);
    
    if (deber) {
        deber.estado = 'completado';
        localStorage.setItem('historialDeberes', JSON.stringify(historial));
        alert('¡Deber marcado como completado! 🎉');
        
        // Cerrar modales y recargar
        document.querySelectorAll('.modal').forEach(m => m.remove());
        document.body.style.overflow = 'auto';
        cargarHistorial();
        actualizarEstadisticas();
    }
}

// Función para eliminar deber
function eliminarDeber(deberId) {
    if (confirm('¿Estás seguro de que quieres eliminar este deber del historial?')) {
        let historial = getHistorial();
        historial = historial.filter(d => d.id !== deberId);
        localStorage.setItem('historialDeberes', JSON.stringify(historial));
        
        // Cerrar modales y recargar
        document.querySelectorAll('.modal').forEach(m => m.remove());
        document.body.style.overflow = 'auto';
        cargarHistorial();
        actualizarEstadisticas();
        
        alert('Deber eliminado del historial');
    }
}

// Función para actualizar estadísticas
function actualizarEstadisticas() {
    const historial = getHistorial();
    const completados = historial.filter(d => d.estado === 'completado').length;
    const tiempoAhorrado = completados * 2; // 2 horas por deber aproximadamente
    
    // Calcular racha (días consecutivos con deberes)
    let racha = 0;
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    
    for (let i = 0; i < 30; i++) {
        const fecha = new Date(hoy);
        fecha.setDate(fecha.getDate() - i);
        const tieneDeberes = historial.some(d => {
            const deberFecha = new Date(d.fecha);
            deberFecha.setHours(0, 0, 0, 0);
            return deberFecha.getTime() === fecha.getTime();
        });
        
        if (tieneDeberes) {
            racha++;
        } else if (i > 0) {
            break;
        }
    }
    
    // Actualizar en la página
    const statNumbers = document.querySelectorAll('.stat-number');
    if (statNumbers[0]) statNumbers[0].textContent = completados;
    if (statNumbers[1]) statNumbers[1].textContent = tiempoAhorrado + 'h';
    if (statNumbers[2]) statNumbers[2].textContent = racha;
}

// Cargar estadísticas al inicio
actualizarEstadisticas();

// Animaciones de entrada
window.addEventListener('load', function() {
    const cards = document.querySelectorAll('.dashboard-card, .stat-card');
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        
        setTimeout(() => {
            card.style.transition = 'all 0.6s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 100);
    });
});

// Protección de ruta - verificar si está logueado
if (!localStorage.getItem('isLoggedIn')) {
    window.location.href = 'index.html';
}
