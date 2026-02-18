/**
 * SISTEMA DE AUTENTICACIÓN
 * Maneja login, registro y validación de credenciales
 * Prompt utilizado: "Implementar sistema de autenticación con validación de credenciales y protección de acceso"
 */

class AuthManager {
  constructor() {
    this.storage = storage;
  }

  /**
   * Realiza el login del usuario
   */
  login(email, password) {
    const user = this.storage.getUserByEmail(email);

    if (!user) {
      throw new Error('Usuario no encontrado');
    }

    if (user.password !== password) {
      throw new Error('Contraseña incorrecta');
    }

    if (!user.isActive) {
      throw new Error('Usuario desactivado');
    }

    this.storage.setCurrentUser(user);
    return user;
  }

  /**
   * Registra un nuevo paciente
   */
  registerPatient(email, password, name, cedula) {
    try {
      const newUser = this.storage.addUser({
        email,
        password,
        name,
        cedula,
        role: 'patient'
      });

      this.storage.setCurrentUser(newUser);
      return newUser;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Realiza el logout del usuario
   */
  logout() {
    this.storage.clearCurrentUser();
    // Usar ruta absoluta desde la raíz del proyecto
    window.location.href = window.location.origin + '/index.html';
  }

  /**
   * Obtiene el usuario actual
   */
  getCurrentUser() {
    return this.storage.getCurrentUser();
  }

  /**
   * Verifica si el usuario está autenticado
   */
  isAuthenticated() {
    return this.storage.isAuthenticated();
  }

  /**
   * Verifica el rol del usuario
   */
  hasRole(role) {
    const user = this.getCurrentUser();
    return user && user.role === role;
  }

  /**
   * Redirige si no está autenticado
   */
  requireAuth() {
    if (!this.isAuthenticated()) {
      window.location.href = 'index.html';
      return false;
    }
    return true;
  }

  /**
   * Redirige si no tiene el rol requerido
   */
  requireRole(role) {
    if (!this.hasRole(role)) {
      window.location.href = 'index.html';
      return false;
    }
    return true;
  }
}

// Crear instancia global
const auth = new AuthManager();
