// Sistema de Clínica Odontológica - Versão GitHub Pages
// Usa localStorage para persistência de dados (sem servidor)

// Global variables
let clientes = [];
let consultas = [];

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    initApp();
    setupEventListeners();
});

// Initialize application
function initApp() {
    loadData();
    updateStats();
    renderClientes();
    renderConsultas();
    populateClienteSelect();
}

// Setup event listeners
function setupEventListeners() {
    document.getElementById('clienteForm').addEventListener('submit', handleClienteSubmit);
    document.getElementById('consultaForm').addEventListener('submit', handleConsultaSubmit);
    document.getElementById('editClienteForm').addEventListener('submit', handleEditClienteSubmit);
}

// Load data from localStorage
function loadData() {
    loadClientes();
    loadConsultas();
}

function loadClientes() {
    const storedClientes = localStorage.getItem('clinica_clientes');
    clientes = storedClientes ? JSON.parse(storedClientes) : [];
}

function loadConsultas() {
    const storedConsultas = localStorage.getItem('clinica_consultas');
    consultas = storedConsultas ? JSON.parse(storedConsultas) : [];
}

// Save data to localStorage
function saveData() {
    localStorage.setItem('clinica_clientes', JSON.stringify(clientes));
    localStorage.setItem('clinica_consultas', JSON.stringify(consultas));
}

// Generate unique ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Client CRUD operations
function addCliente(cliente) {
    cliente.id = generateId();
    cliente.createdAt = new Date().toISOString();
    clientes.push(cliente);
    saveData();
    loadData();
    renderClientes();
    populateClienteSelect();
    updateStats();
}

function updateCliente(id, updatedCliente) {
    const index = clientes.findIndex(c => c.id === id);
    if (index !== -1) {
        clientes[index] = { ...clientes[index], ...updatedCliente };
        saveData();
        loadData();
        renderClientes();
        populateClienteSelect();
    }
}

function deleteCliente(id) {
    if (confirm('Tem certeza que deseja excluir este cliente?')) {
        const hasConsultas = consultas.some(c => c.cliente_id === id);
        if (hasConsultas) {
            alert('Não é possível excluir cliente com consultas agendadas.');
            return;
        }
        
        clientes = clientes.filter(c => c.id !== id);
        saveData();
        loadData();
        renderClientes();
        populateClienteSelect();
        updateStats();
    }
}

// Consultation CRUD operations
function addConsulta(consulta) {
    consulta.id = generateId();
    consulta.createdAt = new Date().toISOString();
    
    // Verificar disponibilidade do horário
    const isAvailable = !consultas.some(c => c.data === consulta.data && c.hora === consulta.hora);
    
    if (!isAvailable) {
        alert('Este horário já está agendado. Por favor, escolha outro horário.');
        return false;
    }
    
    consultas.push(consulta);
    saveData();
    loadData();
    renderConsultas();
    updateStats();
    return true;
}

function updateConsulta(id, updatedConsulta) {
    const index = consultas.findIndex(c => c.id === id);
    if (index !== -1) {
        const isAvailable = !consultas.some(c => 
            c.id !== id && c.data === updatedConsulta.data && c.hora === updatedConsulta.hora
        );
        
        if (!isAvailable) {
            alert('Este horário já está agendado. Por favor, escolha outro horário.');
            return false;
        }
        
        consultas[index] = { ...consultas[index], ...updatedConsulta };
        saveData();
        loadData();
        renderConsultas();
        updateStats();
        return true;
    }
    return false;
}

function deleteConsulta(id) {
    if (confirm('Tem certeza que deseja excluir esta consulta?')) {
        consultas = consultas.filter(c => c.id !== id);
        saveData();
        loadData();
        renderConsultas();
        updateStats();
    }
}

// Render clients in the table
function renderClientes() {
    const tableBody = document.getElementById('clientesTableBody');
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    clientes.forEach(cliente => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${cliente.id.substring(0, 8)}</td>
            <td>${cliente.nome}</td>
            <td>${cliente.telefone}</td>
            <td>${cliente.email || 'N/A'}</td>
            <td>
                <button class="btn btn-edit" onclick="editCliente('${cliente.id}')">Editar</button>
                <button class="btn btn-delete" onclick="deleteCliente('${cliente.id}')">Excluir</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Render consultations in the table
function renderConsultas() {
    const tableBody = document.getElementById('consultasTableBody');
    const emptyState = document.getElementById('emptyState');
    
    if (!tableBody || !emptyState) return;
    
    tableBody.innerHTML = '';
    
    if (consultas.length === 0) {
        emptyState.style.display = 'block';
        document.querySelector('#consultasTab .table-container').style.display = 'none';
    } else {
        emptyState.style.display = 'none';
        document.querySelector('#consultasTab .table-container').style.display = 'block';
        
        consultas.forEach(consulta => {
            const cliente = clientes.find(c => c.id === consulta.cliente_id);
            const clienteNome = cliente ? cliente.nome : 'Cliente não encontrado';
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${consulta.id.substring(0, 8)}</td>
                <td>${clienteNome}</td>
                <td>${formatDate(consulta.data)}</td>
                <td>${consulta.hora}</td>
                <td>${consulta.observacao || 'N/A'}</td>
                <td>
                    <button class="btn btn-edit" onclick="editConsulta('${consulta.id}')">Editar</button>
                    <button class="btn btn-delete" onclick="deleteConsulta('${consulta.id}')">Excluir</button>
                </td>
            `;
            tableBody.appendChild(row);
        });
    }
}

// Populate client select dropdown
function populateClienteSelect() {
    const select = document.getElementById('clienteConsulta');
    if (!select) return;
    
    select.innerHTML = '<option value="">Selecione um paciente...</option>';
    
    clientes.forEach(cliente => {
        const option = document.createElement('option');
        option.value = cliente.id;
        option.textContent = cliente.nome;
        select.appendChild(option);
    });
}

// Update statistics on the dashboard
function updateStats() {
    document.getElementById('totalClientes').textContent = clientes.length;
    document.getElementById('totalConsultas').textContent = consultas.length;
    
    // Contar consultas de hoje
    const hoje = new Date().toISOString().split('T')[0];
    const consultasHoje = consultas.filter(c => c.data === hoje).length;
    document.getElementById('consultasHoje').textContent = consultasHoje;
}

// Format date for display
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR');
}

// Search functions
function searchClientes() {
    const searchTerm = document.getElementById('searchClientes').value.toLowerCase();
    const filteredClientes = clientes.filter(cliente => 
        cliente.nome.toLowerCase().includes(searchTerm) ||
        cliente.telefone.includes(searchTerm) ||
        (cliente.email && cliente.email.toLowerCase().includes(searchTerm))
    );
    
    const tableBody = document.getElementById('clientesTableBody');
    tableBody.innerHTML = '';
    
    filteredClientes.forEach(cliente => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${cliente.id.substring(0, 8)}</td>
            <td>${cliente.nome}</td>
            <td>${cliente.telefone}</td>
            <td>${cliente.email || 'N/A'}</td>
            <td>
                <button class="btn btn-edit" onclick="editCliente('${cliente.id}')">Editar</button>
                <button class="btn btn-delete" onclick="deleteCliente('${cliente.id}')">Excluir</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function searchConsultas() {
    const searchTerm = document.getElementById('searchConsultas').value.toLowerCase();
    
    const filteredConsultas = consultas.filter(consulta => {
        const cliente = clientes.find(c => c.id === consulta.cliente_id);
        const clienteNome = cliente ? cliente.nome : '';
        return clienteNome.toLowerCase().includes(searchTerm) ||
               consulta.data.includes(searchTerm) ||
               consulta.hora.includes(searchTerm);
    });
    
    const tableBody = document.getElementById('consultasTableBody');
    tableBody.innerHTML = '';
    
    filteredConsultas.forEach(consulta => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${consulta.id.substring(0, 8)}</td>
            <td>${clientes.find(c => c.id === consulta.cliente_id)?.nome || 'Cliente não encontrado'}</td>
            <td>${formatDate(consulta.data)}</td>
            <td>${consulta.hora}</td>
            <td>${consulta.observacao || 'N/A'}</td>
            <td>
                <button class="btn btn-edit" onclick="editConsulta('${consulta.id}')">Editar</button>
                <button class="btn btn-delete" onclick="deleteConsulta('${consulta.id}')">Excluir</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Modal functions
function openModal(modalId) {
    document.getElementById(modalId).style.display = 'block';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Tab switching
function showTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active class from all tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab
    document.getElementById(tabName + 'Tab').classList.add('active');
    
    // Add active class to selected tab button
    event.target.classList.add('active');
}

// Close modals when clicking outside
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
    }
}

// Edit functions
function editCliente(id) {
    const cliente = clientes.find(c => c.id === id);
    if (!cliente) return;
    
    document.getElementById('editClienteId').value = cliente.id;
    document.getElementById('editNomeCliente').value = cliente.nome;
    document.getElementById('editTelefoneCliente').value = cliente.telefone;
    document.getElementById('editEmailCliente').value = cliente.email || '';
    
    openModal('editClienteModal');
}

function editConsulta(id) {
    const consulta = consultas.find(c => c.id === id);
    if (!consulta) return;
    
    // Implementar lógica de edição de consulta
    alert('Funcionalidade de edição de consulta a ser implementada');
}

// Handle edit cliente form submission
function handleEditClienteSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById('editClienteId').value;
    const nome = document.getElementById('editNomeCliente').value;
    const telefone = document.getElementById('editTelefoneCliente').value;
    const email = document.getElementById('editEmailCliente').value;
    
    updateCliente(id, {
        nome: nome,
        telefone: telefone,
        email: email
    });
    
    closeModal('editClienteModal');
}

// Handle client form submission
function handleClienteSubmit(e) {
    e.preventDefault();
    
    const nome = document.getElementById('nomeCliente').value;
    const telefone = document.getElementById('telefoneCliente').value;
    const email = document.getElementById('emailCliente').value;
    
    const newCliente = {
        nome: nome,
        telefone: telefone,
        email: email
    };
    
    addCliente(newCliente);
    closeModal('clienteModal');
    document.getElementById('clienteForm').reset();
}

// Handle consultation form submission
function handleConsultaSubmit(e) {
    e.preventDefault();
    
    const clienteId = document.getElementById('clienteConsulta').value;
    const data = document.getElementById('dataConsulta').value;
    const hora = document.getElementById('horaConsulta').value;
    const observacao = document.getElementById('observacaoConsulta').value;
    
    const newConsulta = {
        cliente_id: clienteId,
        cliente_nome: clientes.find(c => c.id === clienteId)?.nome || 'Cliente',
        data: data,
        hora: hora,
        observacao: observacao
    };
    
    if (addConsulta(newConsulta)) {
        closeModal('consultaModal');
        document.getElementById('consultaForm').reset();
    }
}
