/**
 * CONTROLADOR DEL PACIENTE
 * Maneja la lógica UI del dashboard del paciente
 * Prompt utilizado: "Crear controlador para que el paciente solicite, cancele y vea historial de citas"
 */

class PatientController {
  constructor() {
    this.auth = auth;
    this.patientManager = patient;
    this.storage = storage;
    this.ui = ui;
    this.currentCancellingAppointmentId = null;
    this.init();
  }

  init() {
    // Verificar rol
    this.auth.requireRole('patient');

    // Event listeners
    this.setupEventListeners();

    // Cargar datos iniciales
    this.loadStatistics();
    this.loadDoctorsList();
    this.loadAppointments();
  }

  setupEventListeners() {
    // Solicitar cita
    const requestAppointmentForm = document.getElementById('requestAppointmentForm');
    if (requestAppointmentForm) {
      requestAppointmentForm.addEventListener('submit', (e) => this.handleRequestAppointment(e));
    }

    // Filtro de estado
    const statusFilter = document.getElementById('appointmentStatusFilter');
    if (statusFilter) {
      statusFilter.addEventListener('change', (e) => this.handleStatusFilter(e));
    }

    // Confirmación de cancelación
    const confirmCancelBtn = document.getElementById('confirmCancelBtn');
    if (confirmCancelBtn) {
      confirmCancelBtn.addEventListener('click', () => this.confirmCancellation());
    }

    // Fijar fecha mínima (hoy)
    const appointmentDate = document.getElementById('appointmentDate');
    if (appointmentDate) {
      const today = new Date().toISOString().split('T')[0];
      appointmentDate.min = today;
    }
  }

  /**
   * Carga las estadísticas del paciente
   */
  loadStatistics() {
    const stats = this.patientManager.getStatistics();

    document.getElementById('totalAppointments').textContent = stats.totalAppointments;
    document.getElementById('pendingAppointments').textContent = stats.pendingAppointments;
    document.getElementById('confirmedAppointments').textContent = stats.confirmedAppointments;
    document.getElementById('completedAppointments').textContent = stats.completedAppointments;
  }

  /**
   * Carga la lista de doctores disponibles
   */
  loadDoctorsList() {
    const doctors = this.patientManager.getAvailableDoctors();
    const doctorSelect = document.getElementById('appointmentDoctor');

    doctorSelect.innerHTML = '<option value="">Selecciona un doctor</option>';

    if (doctors.length === 0) {
      doctorSelect.innerHTML += '<option disabled>No hay doctores disponibles</option>';
      return;
    }

    doctors.forEach(doctor => {
      const specialty = doctor.specialty || 'N/A';
      const option = document.createElement('option');
      option.value = doctor.id;
      option.textContent = `${doctor.name} - ${specialty}`;
      doctorSelect.appendChild(option);
    });
  }

  /**
   * Carga el historial de citas
   */
  loadAppointments() {
    const appointments = this.patientManager.getMyAppointments();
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

    let actionButton = '';

    // Solo permitir cancelar si está pendiente o confirmada
    if (apt.status === 'pendiente' || apt.status === 'confirmada') {
      actionButton = `
        <button class="btn btn-sm btn-danger" 
                onclick="patientController.showCancelModal('${apt.id}')">
          Cancelar
        </button>
      `;
    }

    return `
      <tr>
        <td>${this.ui.formatDate(apt.date)} ${apt.startTime}</td>
        <td>${apt.doctor?.name || 'N/A'}</td>
        <td>${apt.doctor?.specialty || 'N/A'}</td>
        <td>${apt.reason || 'N/A'}</td>
        <td><span class="badge ${statusBadgeClass}">${apt.status.toUpperCase()}</span></td>
        <td>${actionButton}</td>
      </tr>
    `;
  }

  /**
   * Manejador: Solicitar cita
   */
  handleRequestAppointment(e) {
    e.preventDefault();

    const doctorId = document.getElementById('appointmentDoctor').value.trim();
    const date = document.getElementById('appointmentDate').value.trim();
    const startTime = document.getElementById('appointmentTime').value.trim();
    const reason = document.getElementById('appointmentReason').value.trim();

    if (!doctorId || !date || !startTime || !reason) {
      this.ui.showAlert('Por favor completa todos los campos', 'warning');
      return;
    }

    try {
      this.patientManager.requestAppointment(doctorId, date, startTime, reason);
      this.ui.showAlert('¡Cita solicitada exitosamente! Por favor espera confirmación', 'success');

      // Limpiar formulario
      document.getElementById('requestAppointmentForm').reset();

      // Recargar datos
      this.loadAppointments();
      this.loadStatistics();

      // Cambiar a pestaña de historial para ver la cita
      setTimeout(() => {
        const tab = new bootstrap.Tab(document.getElementById('history-tab'));
        tab.show();
      }, 1000);
    } catch (error) {
      this.ui.showAlert(error.message, 'danger');
    }
  }

  /**
   * Manejador: Filtro de estado
   */
  handleStatusFilter(e) {
    const status = e.target.value;
    let appointments;

    if (!status) {
      appointments = this.patientManager.getMyAppointments();
    } else {
      appointments = this.patientManager.getMyAppointments().filter(apt => apt.status === status);
    }

    this.renderAppointmentsTable(appointments);
  }

  /**
   * Muestra modal para cancelar
   */
  showCancelModal(appointmentId) {
    this.currentCancellingAppointmentId = appointmentId;
    const modal = new bootstrap.Modal(document.getElementById('cancelAppointmentModal'));
    modal.show();
  }

  /**
   * Confirma la cancelación
   */
  confirmCancellation() {
    try {
      this.patientManager.cancelAppointment(this.currentCancellingAppointmentId);
      this.ui.showAlert('¡Cita cancelada exitosamente!', 'success');

      const modal = bootstrap.Modal.getInstance(document.getElementById('cancelAppointmentModal'));
      modal.hide();

      this.loadAppointments();
      this.loadStatistics();
    } catch (error) {
      this.ui.showAlert(error.message, 'danger');
    }
  }
}

// Crear instancia cuando el documento está listo
let patientController;
document.addEventListener('DOMContentLoaded', () => {
  patientController = new PatientController();
});
