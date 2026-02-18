/**
 * ARCHIVO PRINCIPAL DE LÓGICA Y UI
 * Maneja eventos y actualización de interfaz
 * Prompt utilizado: "Crear sistema de manejo de eventos y actualización dinámica de UI"
 */

class UIManager {
  constructor() {
    this.auth = auth;
    this.storage = storage;
    this.admin = admin;
    this.doctor = doctor;
    this.patientManager = patient;
  }

  /**
   * Inicializa eventos globales
   */
  init() {
    this.setupEventListeners();
    this.checkAuthentication();
  }

  /**
   * Configura los listeners de eventos
   */
  setupEventListeners() {
    // Login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', (e) => this.handleLogin(e));
    }

    // Register form
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
      registerForm.addEventListener('submit', (e) => this.handleRegister(e));
    }

    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => this.auth.logout());
    }

    // Tab switching
    const navTabs = document.querySelectorAll('[role="tablist"] button');
    navTabs.forEach(tab => {
      tab.addEventListener('click', (e) => this.switchTab(e));
    });
  }

  /**
   * Maneja el login
   */
  handleLogin(e) {
    e.preventDefault();

    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value.trim();

    if (!email || !password) {
      this.showAlert('Por favor completa todos los campos', 'warning');
      return;
    }

    try {
      const user = this.auth.login(email, password);
      this.showAlert(`¡Bienvenido ${user.name}!`, 'success');

      // Redirigir según rol
      setTimeout(() => {
        if (user.role === 'admin') {
          window.location.href = 'html/admin-dashboard.html';
        } else if (user.role === 'doctor') {
          window.location.href = 'html/doctor-dashboard.html';
        } else if (user.role === 'patient') {
          window.location.href = 'html/patient-dashboard.html';
        }
      }, 1500);
    } catch (error) {
      this.showAlert(error.message, 'danger');
    }
  }

  /**
   * Maneja el registro
   */
  handleRegister(e) {
    e.preventDefault();

    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value.trim();
    const name = document.getElementById('registerName').value.trim();
    const cedula = document.getElementById('registerCedula').value.trim();

    if (!email || !password || !name || !cedula) {
      this.showAlert('Por favor completa todos los campos', 'warning');
      return;
    }

    if (password.length < 6) {
      this.showAlert('La contraseña debe tener al menos 6 caracteres', 'warning');
      return;
    }

    try {
      const user = this.auth.registerPatient(email, password, name, cedula);
      this.showAlert('¡Registro exitoso! Redirigiendo...', 'success');

      setTimeout(() => {
        window.location.href = 'html/patient-dashboard.html';
      }, 1500);
    } catch (error) {
      this.showAlert(error.message, 'danger');
    }
  }

  /**
   * Muestra alertas al usuario
   */
  showAlert(message, type = 'info') {
    const alertContainer = document.getElementById('alertContainer');
    if (!alertContainer) return;

    const alertId = 'alert_' + Date.now();
    const alertHTML = `
      <div id="${alertId}" class="alert alert-${type} alert-dismissible fade show" role="alert">
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
      </div>
    `;

    alertContainer.innerHTML += alertHTML;

    // Auto-hide después de 5 segundos
    setTimeout(() => {
      const alert = document.getElementById(alertId);
      if (alert) {
        alert.remove();
      }
    }, 5000);
  }

  /**
   * Verifica autenticación en dashboards
   */
  checkAuthentication() {
    const currentPage = window.location.pathname;

    if (currentPage.includes('dashboard.html') && !this.auth.isAuthenticated()) {
      window.location.href = '../index.html';
    }
  }

  /**
   * Cambia entre tabs
   */
  switchTab(e) {
    e.preventDefault();
    const tabToggle = new bootstrap.Tab(e.target);
    tabToggle.show();
  }

  /**
   * Actualiza el header con información del usuario
   */
  updateUserInfo() {
    const user = this.auth.getCurrentUser();
    if (!user) return;

    const userNameEl = document.getElementById('userName');
    const userRoleEl = document.getElementById('userRole');

    if (userNameEl) userNameEl.textContent = user.name;
    if (userRoleEl) userRoleEl.textContent = user.role.toUpperCase();
  }

  /**
   * Formatea una fecha
   */
  formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('es-ES', options);
  }

  /**
   * Formatea moneda
   */
  formatCurrency(amount) {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'COP'
    }).format(amount);
  }
}

// Crear instancia global
const ui = new UIManager();

// Inicializar cuando el DOM está listo
document.addEventListener('DOMContentLoaded', () => {
  ui.init();
  ui.updateUserInfo();
});
