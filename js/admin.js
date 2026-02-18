/**
 * FUNCIONALIDADES DEL ADMINISTRADOR
 * Gestión de usuarios, citas y disponibilidades
 * Prompt utilizado: "Crear funciones CRUD para que el admin gestione usuarios y visualice todas las citas"
 */

class AdminManager {
  constructor() {
    this.storage = storage;
    this.auth = auth;
  }

  /**
   * Obtiene todos los usuarios
   */
  getAllUsers() {
    return this.storage.getAllUsers();
  }

  /**
   * Obtiene todos los doctores
   */
  getAllDoctors() {
    return this.storage.getAllDoctors();
  }

  /**
   * Obtiene todos los pacientes
   */
  getAllPatients() {
    return this.storage.getAllPatients();
  }

  /**
   * Crea un nuevo usuario con rol específico
   */
  createUser(email, password, name, role, additionalData = {}) {
    try {
      const newUser = this.storage.addUser({
        email,
        password,
        name,
        role,
        ...additionalData
      });
      return newUser;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Edita un usuario
   */
  editUser(userId, updates) {
    try {
      const updatedUser = this.storage.updateUser(userId, updates);
      return updatedUser;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Elimina un usuario
   */
  deleteUser(userId) {
    try {
      this.storage.deleteUser(userId);
      return true;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Asigna rol a un usuario
   */
  assignRole(userId, newRole) {
    return this.storage.updateUser(userId, { role: newRole });
  }

  /**
   * Obtiene todas las citas
   */
  getAllAppointments() {
    const appointments = this.storage.getAllAppointments();
    // Enriquecer citas con información del doctor y paciente
    return appointments.map(apt => ({
      ...apt,
      doctor: this.storage.getUserById(apt.doctorId),
      patient: this.storage.getUserById(apt.patientId)
    }));
  }

  /**
   * Obtiene citas filtradas por estado
   */
  getAppointmentsByStatus(status) {
    const appointments = this.getAllAppointments();
    return appointments.filter(apt => apt.status === status);
  }

  /**
   * Cambia el estado de una cita
   */
  updateAppointmentStatus(appointmentId, status) {
    return this.storage.changeAppointmentStatus(appointmentId, status);
  }

  /**
   * Visualiza estadísticas del sistema
   */
  getStatistics() {
    const users = this.getAllUsers();
    const appointments = this.getAllAppointments();

    return {
      totalUsers: users.length,
      totalDoctors: this.getAllDoctors().length,
      totalPatients: this.getAllPatients().length,
      totalAppointments: appointments.length,
      pendingAppointments: appointments.filter(apt => apt.status === 'pendiente').length,
      confirmedAppointments: appointments.filter(apt => apt.status === 'confirmada').length,
      completedAppointments: appointments.filter(apt => apt.status === 'atendida').length,
      cancelledAppointments: appointments.filter(apt => apt.status === 'cancelada').length
    };
  }
}

// Crear instancia global
const admin = new AdminManager();
