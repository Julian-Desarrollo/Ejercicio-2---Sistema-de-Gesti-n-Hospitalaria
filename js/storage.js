/**
 * SISTEMA DE GESTIÓN DE localStorage
 * Maneja toda la persistencia de datos en el navegador
 * Prompt utilizado: "Crear un sistema de localStorage para gestionar usuarios, citas y disponibilidad de doctores"
 */

class StorageManager {
  constructor() {
    this.USERS_KEY = 'hospital_users';
    this.APPOINTMENTS_KEY = 'hospital_appointments';
    this.AVAILABILITY_KEY = 'hospital_availability';
    this.CURRENT_USER_KEY = 'hospital_current_user';
    this.initializeData();
  }

  /**
   * Inicializa datos por defecto si no existen
   */
  initializeData() {
    if (!this.getAllUsers().length) {
      // Usuario administrador por defecto
      const adminUser = {
        id: this.generateId(),
        email: 'admin@hospital.com',
        password: 'admin123',
        name: 'Administrador',
        role: 'admin',
        createdAt: new Date()
      };

      // Usuarios de ejemplo
      const doctorUser = {
        id: this.generateId(),
        email: 'doctor@hospital.com',
        password: 'doctor123',
        name: 'Dr. Juan Pérez',
        role: 'doctor',
        specialty: 'Cardiología',
        createdAt: new Date()
      };

      const patientUser = {
        id: this.generateId(),
        email: 'patient@hospital.com',
        password: 'patient123',
        name: 'Carlos González',
        role: 'patient',
        cedula: '12345678',
        createdAt: new Date()
      };

      this.addUser(adminUser);
      this.addUser(doctorUser);
      this.addUser(patientUser);
    }
  }

  /**
   * Genera un ID único
   */
  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  // ===== GESTIÓN DE USUARIOS =====

  /**
   * Obtiene todos los usuarios
   */
  getAllUsers() {
    const users = localStorage.getItem(this.USERS_KEY);
    return users ? JSON.parse(users) : [];
  }

  /**
   * Obtiene un usuario por email
   */
  getUserByEmail(email) {
    const users = this.getAllUsers();
    return users.find(user => user.email.toLowerCase() === email.toLowerCase());
  }

  /**
   * Obtiene un usuario por ID
   */
  getUserById(id) {
    const users = this.getAllUsers();
    return users.find(user => user.id === id);
  }

  /**
   * Obtiene todos los doctores
   */
  getAllDoctors() {
    const users = this.getAllUsers();
    return users.filter(user => user.role === 'doctor');
  }

  /**
   * Obtiene todos los pacientes
   */
  getAllPatients() {
    const users = this.getAllUsers();
    return users.filter(user => user.role === 'patient');
  }

  /**
   * Agrega un nuevo usuario
   */
  addUser(userData) {
    const users = this.getAllUsers();
    
    // Validar que no exista el email
    if (users.some(u => u.email.toLowerCase() === userData.email.toLowerCase())) {
      throw new Error('El email ya está registrado');
    }

    const newUser = {
      id: this.generateId(),
      ...userData,
      createdAt: new Date(),
      isActive: true
    };

    users.push(newUser);
    localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
    return newUser;
  }

  /**
   * Actualiza un usuario
   */
  updateUser(id, updates) {
    const users = this.getAllUsers();
    const index = users.findIndex(u => u.id === id);

    if (index === -1) {
      throw new Error('Usuario no encontrado');
    }

    users[index] = { ...users[index], ...updates, updatedAt: new Date() };
    localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
    return users[index];
  }

  /**
   * Elimina un usuario
   */
  deleteUser(id) {
    const users = this.getAllUsers();
    const filteredUsers = users.filter(u => u.id !== id);
    localStorage.setItem(this.USERS_KEY, JSON.stringify(filteredUsers));
  }

  // ===== GESTIÓN DE CITAS =====

  /**
   * Obtiene todas las citas
   */
  getAllAppointments() {
    const appointments = localStorage.getItem(this.APPOINTMENTS_KEY);
    return appointments ? JSON.parse(appointments) : [];
  }

  /**
   * Obtiene citas de un paciente
   */
  getPatientAppointments(patientId) {
    const appointments = this.getAllAppointments();
    return appointments.filter(apt => apt.patientId === patientId);
  }

  /**
   * Obtiene citas de un doctor
   */
  getDoctorAppointments(doctorId) {
    const appointments = this.getAllAppointments();
    return appointments.filter(apt => apt.doctorId === doctorId);
  }

  /**
   * Crea una nueva cita
   */
  createAppointment(appointmentData) {
    const appointments = this.getAllAppointments();
    
    const newAppointment = {
      id: this.generateId(),
      ...appointmentData,
      status: 'pendiente',
      createdAt: new Date()
    };

    appointments.push(newAppointment);
    localStorage.setItem(this.APPOINTMENTS_KEY, JSON.stringify(appointments));
    return newAppointment;
  }

  /**
   * Actualiza una cita
   */
  updateAppointment(id, updates) {
    const appointments = this.getAllAppointments();
    const index = appointments.findIndex(apt => apt.id === id);

    if (index === -1) {
      throw new Error('Cita no encontrada');
    }

    appointments[index] = { ...appointments[index], ...updates, updatedAt: new Date() };
    localStorage.setItem(this.APPOINTMENTS_KEY, JSON.stringify(appointments));
    return appointments[index];
  }

  /**
   * Cancela una cita
   */
  cancelAppointment(id) {
    return this.updateAppointment(id, { status: 'cancelada' });
  }

  /**
   * Cambia el estado de una cita
   */
  changeAppointmentStatus(id, status) {
    return this.updateAppointment(id, { status });
  }

  // ===== GESTIÓN DE DISPONIBILIDAD =====

  /**
   * Obtiene todas las disponibilidades
   */
  getAllAvailability() {
    const availability = localStorage.getItem(this.AVAILABILITY_KEY);
    return availability ? JSON.parse(availability) : [];
  }

  /**
   * Obtiene disponibilidades de un doctor
   */
  getDoctorAvailability(doctorId) {
    const availability = this.getAllAvailability();
    return availability.filter(avail => avail.doctorId === doctorId);
  }

  /**
   * Agrega disponibilidad de un doctor
   */
  addAvailability(availabilityData) {
    const availability = this.getAllAvailability();

    const newAvailability = {
      id: this.generateId(),
      ...availabilityData,
      createdAt: new Date()
    };

    availability.push(newAvailability);
    localStorage.setItem(this.AVAILABILITY_KEY, JSON.stringify(availability));
    return newAvailability;
  }

  /**
   * Actualiza disponibilidad
   */
  updateAvailability(id, updates) {
    const availability = this.getAllAvailability();
    const index = availability.findIndex(avail => avail.id === id);

    if (index === -1) {
      throw new Error('Disponibilidad no encontrada');
    }

    availability[index] = { ...availability[index], ...updates };
    localStorage.setItem(this.AVAILABILITY_KEY, JSON.stringify(availability));
    return availability[index];
  }

  /**
   * Elimina disponibilidad
   */
  deleteAvailability(id) {
    const availability = this.getAllAvailability();
    const filtered = availability.filter(avail => avail.id !== id);
    localStorage.setItem(this.AVAILABILITY_KEY, JSON.stringify(filtered));
  }

  // ===== GESTIÓN DE SESIÓN =====

  /**
   * Guarda el usuario actual (login)
   */
  setCurrentUser(user) {
    localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(user));
  }

  /**
   * Obtiene el usuario actual
   */
  getCurrentUser() {
    const user = localStorage.getItem(this.CURRENT_USER_KEY);
    return user ? JSON.parse(user) : null;
  }

  /**
   * Limpia la sesión del usuario (logout)
   */
  clearCurrentUser() {
    localStorage.removeItem(this.CURRENT_USER_KEY);
  }

  /**
   * Verifica si hay usuario logueado
   */
  isAuthenticated() {
    return this.getCurrentUser() !== null;
  }
}

// Crear instancia global
const storage = new StorageManager();
