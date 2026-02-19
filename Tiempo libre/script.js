// Modal de inicio de sesión
const modal = document.getElementById('loginModal');
const closeBtn = document.querySelector('.close');

// Abrir modal al hacer clic en los botones
document.querySelectorAll('.cta-button, .cta-button-large, .plan-button').forEach(button => {
    button.addEventListener('click', function(e) {
        e.preventDefault();
        
        // Efecto de click
        this.style.transform = 'scale(0.95)';
        setTimeout(() => {
            this.style.transform = '';
        }, 150);
        
        // Abrir modal
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden'; // Prevenir scroll
    });
});

// Cerrar modal al hacer clic en X
closeBtn.addEventListener('click', function() {
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
});

// Cerrar modal al hacer clic fuera del contenido
window.addEventListener('click', function(event) {
    if (event.target === modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
});

// Cerrar modal con tecla ESC
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape' && modal.style.display === 'block') {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
});

// Manejar el formulario de inicio de sesión
document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    // Extraer nombre de usuario del email
    const username = email.split('@')[0];
    
    // Verificar si es admin
    const isAdmin = username === 'gabrielsolazllinares';
    
    // Guardar sesión en localStorage
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('userName', username);
    localStorage.setItem('userEmail', email);
    localStorage.setItem('isAdmin', isAdmin);
    
    // Redirigir al dashboard correspondiente
    if (isAdmin) {
        window.location.href = 'admin.html';
    } else {
        window.location.href = 'dashboard.html';
    }
});

// Link de registro
document.getElementById('registerLink').addEventListener('click', function(e) {
    e.preventDefault();
    alert('Redirigiendo a la página de registro...');
    // Aquí puedes redirigir a una página de registro o abrir otro modal
});

// Animación de entrada para las tarjetas cuando aparecen en viewport
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Aplicar animación a las tarjetas
document.querySelectorAll('.solution-card, .pricing-card, .benefit-card, .problem-item').forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(30px)';
    card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(card);
});

// Efecto parallax suave en el hero
window.addEventListener('scroll', function() {
    const scrolled = window.pageYOffset;
    const hero = document.querySelector('.hero-content');
    if (hero) {
        hero.style.transform = `translateY(${scrolled * 0.5}px)`;
        hero.style.opacity = 1 - (scrolled / 600);
    }
});

// Contador animado para los precios (opcional)
function animateValue(element, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        element.textContent = Math.floor(progress * (end - start) + start) + '€';
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

// Activar contador cuando las tarjetas de precio sean visibles
const priceObserver = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting && !entry.target.classList.contains('animated')) {
            const priceElement = entry.target.querySelector('.amount');
            const priceValue = parseInt(priceElement.textContent);
            priceElement.textContent = '0€';
            animateValue(priceElement, 0, priceValue, 1000);
            entry.target.classList.add('animated');
        }
    });
}, { threshold: 0.5 });

document.querySelectorAll('.pricing-card').forEach(card => {
    priceObserver.observe(card);
});
