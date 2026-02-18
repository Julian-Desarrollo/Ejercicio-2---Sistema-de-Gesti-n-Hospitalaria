/**
 * CONTROLADOR DEL DOCTOR
 * Maneja la lógica UI del dashboard del doctor
 * Prompt utilizado: "Crear controlador para que el doctor gestione disponibilidad y citas"
 */

class DoctorController {
  constructor() {
    this.auth = auth;
    this.doctor = doctor;
    this.storage = storage;
    this.ui = ui;
    this.currentAppointmentId = null;
    this.init();
  }

  init() {
    // Verificar rol
    this.auth.requireRole('doctor');

    // Event listeners
    this.setupEventListeners();

    // Cargar datos iniciales
    this.loadStatistics();
    this.loadAvailability();
    this.loadAppointments();
  }

  setupEventListeners() {
    // Agregar disponibilidad
    const addAvailabilityForm = document.getElementById('addAvailabilityForm');
    if (addAvailabilityForm) {
      addAvailabilityForm.addEventListener('submit', (e) => this.handleAddAvailability(e));
    }

    // Filtro de citas
    const appointmentFilter = document.getElementById('appointmentFilter');
    if (appointmentFilter) {
      appointmentFilter.addEventListener('change', (e) => this.handleAppointmentFilter(e));
    }

    // Acción en cita
    const appointmentActionForm = document.getElementById('appointmentActionForm');
    if (appointmentActionForm) {
      appointmentActionForm.addEventListener('submit', (e) => this.handleAppointmentAction(e));
    }

    // Cambio de acción
    const appointmentAction = document.getElementById('appointmentAction');
    if (appointmentAction) {
      appointmentAction.addEventListener('change', (e) => this.handleActionChange(e));
    }

    // Fijar fecha mínima de disponibilidad (hoy)
    const availabilityDate = document.getElementById('availabilityDate');
    if (availabilityDate) {
      const today = new Date().toISOString().split('T')[0];
      availabilityDate.min = today;
    }
  }

  /**
   * Carga las estadísticas del doctor
   */
  loadStatistics() {
    const stats = this.doctor.getStatistics();

    document.getElementById('totalAppointments').textContent = stats.totalAppointments;
    document.getElementById('pendingAppointments').textContent = stats.pendingAppointments;
    document.getElementById('confirmedAppointments').textContent = stats.confirmedAppointments;
    document.getElementById('completedAppointments').textContent = stats.completedAppointments;
  }

  /**
   * Carga la disponibilidad del doctor
   */
  loadAvailability() {
    const availability = this.doctor.getMyAvailability();
    const tbody = document.getElementById('availabilityTableBody');
    const emptyState = document.getElementById('emptyAvailability');

    if (!availability.length) {
      document.getElementById('availabilityTableContainer').style.display = 'none';
      emptyState.style.display = 'block';
      return;
    }

    document.getElementById('availabilityTableContainer').style.display = 'block';
    emptyState.style.display = 'none';

    tbody.innerHTML = availability.map(avail => `
      <tr>
        <td>${this.ui.formatDate(avail.date)}</td>
        <td>${avail.startTime}</td>
        <td>${avail.endTime}</td>
        <td>
          <span class="badge badge-success">Disponible</span>
        </td>
        <td>
          <button class="btn btn-sm btn-danger" 
                  onclick="doctorController.deleteAvailability('${avail.id}')">
            Eliminar
          </button>
        </td>
      </tr>
    `).join('');
  }

  /**
   * Carga las citas del doctor
   */
  loadAppointments() {
    const appointments = this.doctor.getMyAppointments();
    this.renderAppointmentsTable(appointments);
  }

  /**
   * Renderiza tabla de citas
   */
  renderAppointmentsTable(appointments) {
    const tbody = document.getElementById('appointmentsTableBody');
    const emptyState = document.getElementById('emptyAppointments');

    if (!appointments.length) {
      document.getElementById('appointmentsTableContainer').style.display = 'none';
      emptyState.style.display = 'block';
      return;
    }

    document.getElementById('appointmentsTableContainer').style.display = 'block';
    emptyState.style.display = 'none';

    tbody.innerHTML = appointments.map(apt => this.createAppointmentRow(apt)).join('');
  }

  /**
   * Crea una fila de tabla para una cita
   */
  createAppointmentRow(apt) {
    const statusBadgeClass = {
      'pendiente': 'badge-pending',
      'confirmada': 'badge-confirmed',
      'atendida': 'badge-completed',
      'cancelada': 'badge-cancelled'
    }[apt.status];

    let actionButtons = '';

    if (apt.status === 'pendiente' || apt.status === 'confirmada') {
      actionButtons = `
        <button class="btn btn-sm btn-success" 
                onclick="doctorController.showAppointmentActionModal('${apt.id}')">
          Acción
        </button>
      `;
    }

    return `
      <tr>
        <td>${this.ui.formatDate(apt.date)} ${apt.startTime}</td>
        <td>${apt.patient?.name || 'N/A'}</td>
        <td>${apt.reason || 'N/A'}</td>
        <td><span class="badge ${statusBadgeClass}">${apt.status.toUpperCase()}</span></td>
        <td>${actionButtons}</td>
      </tr>
    `;
  }

  /**
   * Manejador: Agregar disponibilidad
   */
  handleAddAvailability(e) {
    e.preventDefault();

    const date = document.getElementById('availabilityDate').value;
    const startTime = document.getElementById('availabilityStartTime').value;
    const endTime = document.getElementById('availabilityEndTime').value;

    if (!date || !startTime || !endTime) {
      this.ui.showAlert('Por favor completa todos los campos', 'warning');
      return;
    }

    // Validar que startTime < endTime
    if (startTime >= endTime) {
      this.ui.showAlert('La hora de inicio debe ser menor a la hora de fin', 'warning');
      return;
    }

    try {
      this.doctor.addAvailability(date, startTime, endTime);
      this.ui.showAlert('¡Disponibilidad agregada exitosamente!', 'success');

      // Limpiar formulario
      document.getElementById('addAvailabilityForm').reset();

      const modal = bootstrap.Modal.getInstance(document.getElementById('addAvailabilityModal'));
      modal.hide();

      this.loadAvailability();
      this.loadStatistics();
    } catch (error) {
      this.ui.showAlert(error.message, 'danger');
    }
  }

  /**
   * Manejador: Filtro de citas
   */
  handleAppointmentFilter(e) {
    const status = e.target.value;
    let appointments;

    if (status) {
      appointments = this.doctor.getMyAppointments().filter(apt => apt.status === status);
    } else {
      appointments = this.doctor.getMyAppointments();
    }

    this.renderAppointmentsTable(appointments);
  }

  /**
   * Muestra modal de acción en cita
   */
  showAppointmentActionModal(appointmentId) {
    this.currentAppointmentId = appointmentId;
    document.getElementById('appointmentAction').value = '';
    document.getElementById('notesGroup').style.display = 'none';

    const modal = new bootstrap.Modal(document.getElementById('appointmentActionModal'));
    modal.show();
  }

  /**
   * Manejador: Cambio de tipo de acción
   */
  handleActionChange(e) {
    const action = e.target.value;
    const notesGroup = document.getElementById('notesGroup');

    if (action === 'complete') {
      notesGroup.style.display = 'block';
    } else {
      notesGroup.style.display = 'none';
    }
  }

  /**
   * Manejador: Acción en cita
   */
  handleAppointmentAction(e) {
    e.preventDefault();

    const action = document.getElementById('appointmentAction').value;
    const notes = document.getElementById('appointmentNotes').value.trim();

    if (!action) {
      this.ui.showAlert('Selecciona una acción', 'warning');
      return;
    }

    try {
      if (action === 'confirm') {
        this.doctor.confirmAppointment(this.currentAppointmentId);
        this.ui.showAlert('¡Cita confirmada!', 'success');
      } else if (action === 'complete') {
        this.doctor.completeAppointment(this.currentAppointmentId, notes);
        this.ui.showAlert('¡Cita marcada como atendida!', 'success');
      }

      const modal = bootstrap.Modal.getInstance(document.getElementById('appointmentActionModal'));
      modal.hide();

      this.loadAppointments();
      this.loadStatistics();
    } catch (error) {
      this.ui.showAlert(error.message, 'danger');
    }
  }

  /**
   * Elimina una disponibilidad
   */
  deleteAvailability(availabilityId) {
    if (!confirm('¿Estás seguro de que deseas eliminar esta disponibilidad?')) {
      return;
    }

    try {
      this.doctor.deleteAvailability(availabilityId);
      this.ui.showAlert('Disponibilidad eliminada', 'success');
      this.loadAvailability();
    } catch (error) {
      this.ui.showAlert(error.message, 'danger');
    }
  }
}

// Crear instancia cuando el documento está listo
let doctorController;
document.addEventListener('DOMContentLoaded', () => {
  doctorController = new DoctorController();
});
