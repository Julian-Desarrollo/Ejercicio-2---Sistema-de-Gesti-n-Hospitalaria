/**
 * CONTROLADOR DEL ADMIN
 * Maneja la lógica UI del dashboard del administrador
 * Prompt utilizado: "Crear controlador de eventos para la interfaz de administrador"
 */

class AdminController {
  constructor() {
    this.auth = auth;
    this.admin = admin;
    this.storage = storage;
    this.ui = ui;
    this.currentEditingUserId = null;
    this.currentEditingAppointmentId = null;
    this.init();
  }

  init() {
    // Verificar rol
    this.auth.requireRole('admin');

    // Event listeners
    this.setupEventListeners();

    // Cargar datos iniciales
    this.loadStatistics();
    this.loadUsers();
    this.loadAppointments();
  }

  setupEventListeners() {
    // Crear usuario
    const createUserForm = document.getElementById('createUserForm');
    if (createUserForm) {
      createUserForm.addEventListener('submit', (e) => this.handleCreateUser(e));
    }

    // Cambio de rol en el formulario
    const newUserRole = document.getElementById('newUserRole');
    if (newUserRole) {
      newUserRole.addEventListener('change', (e) => this.handleRoleChange(e));
    }

    // Filtro de estado de citas
    const statusFilter = document.getElementById('statusFilter');
    if (statusFilter) {
      statusFilter.addEventListener('change', (e) => this.handleStatusFilter(e));
    }

    // Editar estado de cita
    const editAppointmentForm = document.getElementById('editAppointmentForm');
    if (editAppointmentForm) {
      editAppointmentForm.addEventListener('submit', (e) => this.handleUpdateAppointmentStatus(e));
    }
  }

  /**
   * Carga las estadísticas del sistema
   */
  loadStatistics() {
    const stats = this.admin.getStatistics();

    document.getElementById('totalUsers').textContent = stats.totalUsers;
    document.getElementById('totalDoctors').textContent = stats.totalDoctors;
    document.getElementById('totalPatients').textContent = stats.totalPatients;
    document.getElementById('totalAppointments').textContent = stats.totalAppointments;
  }

  /**
   * Carga la lista de usuarios
   */
  loadUsers() {
    const users = this.admin.getAllUsers();
    const tbody = document.getElementById('usersTableBody');

    if (!users.length) {
      tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No hay usuarios</td></tr>';
      return;
    }

    tbody.innerHTML = users.map(user => `
      <tr>
        <td>${user.name}</td>
        <td>${user.email}</td>
        <td><span class="badge badge-primary">${user.role.toUpperCase()}</span></td>
        <td>${this.ui.formatDate(user.createdAt)}</td>
        <td>
          <button class="btn btn-sm btn-warning" 
                  onclick="adminController.showEditUserModal('${user.id}')">
            Editar
          </button>
          <button class="btn btn-sm btn-danger" 
                  onclick="adminController.deleteUser('${user.id}')">
            Eliminar
          </button>
        </td>
      </tr>
    `).join('');
  }

  /**
   * Carga las citas
   */
  loadAppointments() {
    const appointments = this.admin.getAllAppointments();
    this.renderAppointmentsTable(appointments);
  }

  /**
   * Renderiza tabla de citas
   */
  renderAppointmentsTable(appointments) {
    const tbody = document.getElementById('appointmentsTableBody');

    if (!appointments.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">No hay citas</td></tr>';
      return;
    }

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

    return `
      <tr>
        <td>${this.ui.formatDate(apt.date)} ${apt.startTime}</td>
        <td>${apt.patient?.name || 'N/A'}</td>
        <td>${apt.doctor?.name || 'N/A'}</td>
        <td><span class="badge ${statusBadgeClass}">${apt.status.toUpperCase()}</span></td>
        <td>${apt.reason || 'N/A'}</td>
        <td>
          <button class="btn btn-sm btn-primary" 
                  onclick="adminController.showEditAppointmentModal('${apt.id}')">
            Cambiar Estado
          </button>
        </td>
      </tr>
    `;
  }

  /**
   * Manejador: Crear usuario
   */
  handleCreateUser(e) {
    e.preventDefault();

    const name = document.getElementById('newUserName').value.trim();
    const email = document.getElementById('newUserEmail').value.trim();
    const password = document.getElementById('newUserPassword').value.trim();
    const role = document.getElementById('newUserRole').value;

    if (!name || !email || !password || !role) {
      this.ui.showAlert('Por favor completa todos los campos', 'warning');
      return;
    }

    try {
      const additionalData = {};

      if (role === 'doctor') {
        const specialty = document.getElementById('newUserSpecialty').value.trim();
        if (!specialty) {
          this.ui.showAlert('Debes especificar la especialidad del doctor', 'warning');
          return;
        }
        additionalData.specialty = specialty;
      }

      if (role === 'patient') {
        const cedula = document.getElementById('newUserCedula').value.trim();
        if (!cedula) {
          this.ui.showAlert('Debes especificar la cédula del paciente', 'warning');
          return;
        }
        additionalData.cedula = cedula;
      }

      this.admin.createUser(email, password, name, role, additionalData);
      this.ui.showAlert(`¡Usuario ${name} creado exitosamente!`, 'success');

      // Limpiar formulario y recarga
      document.getElementById('createUserForm').reset();
      document.getElementById('newUserRole').value = '';
      document.getElementById('specialtyGroup').style.display = 'none';
      document.getElementById('cedulaGroup').style.display = 'none';

      const modal = bootstrap.Modal.getInstance(document.getElementById('createUserModal'));
      modal.hide();

      this.loadUsers();
      this.loadStatistics();
    } catch (error) {
      this.ui.showAlert(error.message, 'danger');
    }
  }

  /**
   * Manejador: Cambio de rol
   */
  handleRoleChange(e) {
    const role = e.target.value;

    document.getElementById('specialtyGroup').style.display = role === 'doctor' ? 'block' : 'none';
    document.getElementById('cedulaGroup').style.display = role === 'patient' ? 'block' : 'none';
  }

  /**
   * Manejador: Filtro de estado
   */
  handleStatusFilter(e) {
    const status = e.target.value;
    let appointments;

    if (status) {
      appointments = this.admin.getAppointmentsByStatus(status);
    } else {
      appointments = this.admin.getAllAppointments();
    }

    this.renderAppointmentsTable(appointments);
  }

  /**
   * Muestra modal para editar estado de cita
   */
  showEditAppointmentModal(appointmentId) {
    this.currentEditingAppointmentId = appointmentId;
    const modal = new bootstrap.Modal(document.getElementById('editAppointmentModal'));
    modal.show();
  }

  /**
   * Manejador: Actualizar estado de cita
   */
  handleUpdateAppointmentStatus(e) {
    e.preventDefault();

    const newStatus = document.getElementById('appointmentStatus').value;

    if (!newStatus) {
      this.ui.showAlert('Selecciona un estado', 'warning');
      return;
    }

    try {
      this.admin.updateAppointmentStatus(this.currentEditingAppointmentId, newStatus);
      this.ui.showAlert('Estado de cita actualizado exitosamente', 'success');

      const modal = bootstrap.Modal.getInstance(document.getElementById('editAppointmentModal'));
      modal.hide();

      this.loadAppointments();
      this.loadStatistics();
    } catch (error) {
      this.ui.showAlert(error.message, 'danger');
    }
  }

  /**
   * Elimina un usuario
   */
  deleteUser(userId) {
    if (!confirm('¿Estás seguro de que deseas eliminar este usuario?')) {
      return;
    }

    try {
      this.admin.deleteUser(userId);
      this.ui.showAlert('Usuario eliminado exitosamente', 'success');
      this.loadUsers();
      this.loadStatistics();
    } catch (error) {
      this.ui.showAlert(error.message, 'danger');
    }
  }

  /**
   * Muestra modal para editar usuario (para futuras mejoras)
   */
  showEditUserModal(userId) {
    this.ui.showAlert('Funcionalidad de edición en desarrollo', 'info');
  }
}

// Crear instancia cuando el documento está listo
let adminController;
document.addEventListener('DOMContentLoaded', () => {
  adminController = new AdminController();
});
