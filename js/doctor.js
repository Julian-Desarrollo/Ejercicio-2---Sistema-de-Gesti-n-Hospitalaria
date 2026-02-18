/**
 * FUNCIONALIDADES DEL DOCTOR
 * Gestión de disponibilidad y citas asignadas
 * Prompt utilizado: "Implementar funciones para que el doctor registre su disponibilidad y marque citas como atendidas"
 */

class DoctorManager {
  constructor() {
    this.storage = storage;
    this.auth = auth;
  }

  /**
   * Obtiene el doctor actual
   */
  getCurrentDoctor() {
    return this.auth.getCurrentUser();
  }

  /**
   * Registra disponibilidad del doctor
   */
  addAvailability(date, startTime, endTime) {
    const doctor = this.getCurrentDoctor();

    if (!doctor || doctor.role !== 'doctor') {
      throw new Error('Usuario no autorizado');
    }

    // Validar que la fecha sea futura
    const selectedDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      throw new Error('La fecha debe ser en el futuro');
    }

    try {
      const availability = this.storage.addAvailability({
        doctorId: doctor.id,
        date,
        startTime,
        endTime,
        isAvailable: true
      });

      return availability;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Obtiene la disponibilidad del doctor actual
   */
  getMyAvailability() {
    const doctor = this.getCurrentDoctor();
    return this.storage.getDoctorAvailability(doctor.id);
  }

  /**
   * Elimina una disponibilidad
   */
  deleteAvailability(availabilityId) {
    this.storage.deleteAvailability(availabilityId);
    return true;
  }

  /**
   * Obtiene citas asignadas al doctor actual
   */
  getMyAppointments() {
    const doctor = this.getCurrentDoctor();
    const appointments = this.storage.getDoctorAppointments(doctor.id);

    // Enriquecer con información del paciente
    return appointments.map(apt => ({
      ...apt,
      patient: this.storage.getUserById(apt.patientId)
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
   * Marca una cita como atendida
   */
  completeAppointment(appointmentId, notes = '') {
    try {
      const appointment = this.storage.updateAppointment(appointmentId, {
        status: 'atendida',
        completedAt: new Date(),
        notes
      });

      return appointment;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Confirma una cita
   */
  confirmAppointment(appointmentId) {
    try {
      const appointment = this.storage.updateAppointment(appointmentId, {
        status: 'confirmada',
        confirmedAt: new Date()
      });

      return appointment;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Obtiene estadísticas del doctor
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
const doctor = new DoctorManager();
