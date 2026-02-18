/**
 * FUNCIONALIDADES DEL PACIENTE
 * Solicitar citas, ver historial y cancelar citas
 * Prompt utilizado: "Crear funciones para que los pacientes soliciten citas, vean su historial y cancelen citas"
 */

class PatientManager {
  constructor() {
    this.storage = storage;
    this.auth = auth;
  }

  /**
   * Obtiene el paciente actual
   */
  getCurrentPatient() {
    return this.auth.getCurrentUser();
  }

  /**
   * Solicita una nueva cita
   */
  requestAppointment(doctorId, date, startTime, reason) {
    const patient = this.getCurrentPatient();

    if (!patient || patient.role !== 'patient') {
      throw new Error('Usuario no autorizado');
    }

    // Validar que la fecha sea futura
    const selectedDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      throw new Error('La fecha debe ser en el futuro');
    }

    // Validar que el doctor exista
    const doctorExists = this.storage.getUserById(doctorId);
    if (!doctorExists || doctorExists.role !== 'doctor') {
      throw new Error('Doctor no encontrado');
    }

    try {
      const appointment = this.storage.createAppointment({
        patientId: patient.id,
        doctorId,
        date,
        startTime,
        reason,
        status: 'pendiente'
      });

      return appointment;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Obtiene el historial de citas del paciente
   */
  getMyAppointments() {
    const patient = this.getCurrentPatient();
    const appointments = this.storage.getPatientAppointments(patient.id);

    // Enriquecer con información del doctor
    return appointments.map(apt => ({
      ...apt,
      doctor: this.storage.getUserById(apt.doctorId)
    }));
  }

  /**
   * Obtiene citas pendientes
   */
  getPendingAppointments() {
    return this.getMyAppointments().filter(apt => apt.status === 'pendiente');
  }

  /**
   * Obtiene citas confirmadas
   */
  getConfirmedAppointments() {
    return this.getMyAppointments().filter(apt => apt.status === 'confirmada');
  }

  /**
   * Obtiene citas completadas
   */
  getCompletedAppointments() {
    return this.getMyAppointments().filter(apt => apt.status === 'atendida');
  }

  /**
   * Obtiene citas canceladas
   */
  getCancelledAppointments() {
    return this.getMyAppointments().filter(apt => apt.status === 'cancelada');
  }

  /**
   * Cancela una cita
   */
  cancelAppointment(appointmentId) {
    const appointment = this.storage.getAppointmentById?.(appointmentId) || 
                       this.storage.getAllAppointments().find(a => a.id === appointmentId);

    if (!appointment) {
      throw new Error('Cita no encontrada');
    }

    // Solo el paciente propietario puede cancelar
    const patient = this.getCurrentPatient();
    if (appointment.patientId !== patient.id) {
      throw new Error('No tienes permiso para cancelar esta cita');
    }

    // No se puede cancelar si ya está atendida
    if (appointment.status === 'atendida') {
      throw new Error('No se puede cancelar una cita ya atendida');
    }

    try {
      const cancelled = this.storage.cancelAppointment(appointmentId);
      return cancelled;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Obtiene doctores disponibles
   */
  getAvailableDoctors() {
    return this.storage.getAllDoctors();
  }

  /**
   * Obtiene disponibilidades de un doctor
   */
  getDoctorAvailability(doctorId) {
    return this.storage.getDoctorAvailability(doctorId);
  }

  /**
   * Obtiene estadísticas del paciente
   */
  getStatistics() {
    const appointments = this.getMyAppointments();

    return {
      totalAppointments: appointments.length,
      pendingAppointments: appointments.filter(apt => apt.status === 'pendiente').length,
      confirmedAppointments: appointments.filter(apt => apt.status === 'confirmada').length,
      completedAppointments: appointments.filter(apt => apt.status === 'atendida').length,
      cancelledAppointments: appointments.filter(apt => apt.status === 'cancelada').length
    };
  }
}

// Crear instancia global
const patient = new PatientManager();
