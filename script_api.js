// Global variables
let clientes = [];
let consultas = [];

// API base URL
const API_BASE_URL = 'http://localhost:5000/api';

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    loadData();
    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    document.getElementById('clienteForm').addEventListener('submit', handleClienteSubmit);
    document.getElementById('consultaForm').addEventListener('submit', handleConsultaSubmit);
}

// Load data from API
async function loadData() {
    try {
        await Promise.all([
            loadClientes(),
            loadConsultas()
        ]);
        updateStats();
    } catch (error) {
        console.error('Erro ao carregar dados:', error);
        alert('Erro ao carregar dados do servidor');
    }
}

async function loadClientes() {
    try {
        const response = await fetch(`${API_BASE_URL}/clientes`);
        clientes = await response.json();
        renderClientes();
        populateClienteSelect();
    } catch (error) {
        console.error('Erro ao carregar clientes:', error);
    }
}

async function loadConsultas() {
    try {
        const response = await fetch(`${API_BASE_URL}/consultas`);
        consultas = await response.json();
        renderConsultas();
    } catch (error) {
        console.error('Erro ao carregar consultas:', error);
    }
}

async function loadEstatisticas() {
    try {
        const response = await fetch(`${API_BASE_URL}/estatisticas`);
        const stats = await response.json();
        
        document.getElementById('totalClientes').textContent = stats.totalClientes;
        document.getElementById('totalConsultas').textContent = stats.totalConsultas;
        document.getElementById('consultasHoje').textContent = stats.consultasHoje;
    } catch (error) {
        console.error('Erro ao carregar estatísticas:', error);
    }
}

// Update statistics on the dashboard
function updateStats() {
    loadEstatisticas();
}

// Render clients in the table
function renderClientes() {
    const tableBody = document.getElementById('clientesTableBody');
    tableBody.innerHTML = '';
    
    clientes.forEach(cliente => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${cliente.id}</td>
            <td>${cliente.nome}</td>
            <td>${cliente.telefone}</td>
            <td>${cliente.email || 'N/A'}</td>
            <td>
                <button class="btn btn-edit" onclick="editCliente(${cliente.id})">Editar</button>
                <button class="btn btn-delete" onclick="deleteCliente(${cliente.id})">Excluir</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Render consultations in the table
function renderConsultas() {
    const tableBody = document.getElementById('consultasTableBody');
    const emptyState = document.getElementById('emptyState');
    
    tableBody.innerHTML = '';
    
    if (consultas.length === 0) {
        emptyState.style.display = 'block';
        document.querySelector('#consultasTab .table-container').style.display = 'none';
    } else {
        emptyState.style.display = 'none';
        document.querySelector('#consultasTab .table-container').style.display = 'block';
        
        consultas.forEach(consulta => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${consulta.id}</td>
                <td>${consulta.cliente_nome}</td>
                <td>${formatDate(consulta.data)}</td>
                <td>${consulta.hora}</td>
                <td>${consulta.observacao || 'N/A'}</td>
                <td>
                    <button class="btn btn-edit" onclick="editConsulta(${consulta.id})">Editar</button>
                    <button class="btn btn-delete" onclick="deleteConsulta(${consulta.id})">Excluir</button>
                </td>
            `;
            tableBody.appendChild(row);
        });
    }
}

// Populate client select dropdown
function populateClienteSelect() {
    const select = document.getElementById('clienteConsulta');
    select.innerHTML = '<option value="">Selecione um paciente...</option>';
    
    clientes.forEach(cliente => {
        const option = document.createElement('option');
        option.value = cliente.id;
        option.textContent = cliente.nome;
        select.appendChild(option);
    });
}

// Handle client form submission
async function handleClienteSubmit(e) {
    e.preventDefault();
    
    const nome = document.getElementById('nomeCliente').value;
    const telefone = document.getElementById('telefoneCliente').value;
    const email = document.getElementById('emailCliente').value;
    
    try {
        const response = await fetch(`${API_BASE_URL}/clientes`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                nome: nome,
                telefone: telefone,
                email: email
            })
        });
        
        const result = await response.json();
        
        if (response.ok) {
            await loadClientes();
            closeModal('clienteModal');
            document.getElementById('clienteForm').reset();
        } else {
            alert(result.error || 'Erro ao cadastrar cliente');
        }
    } catch (error) {
        console.error('Erro ao cadastrar cliente:', error);
        alert('Erro ao conectar com o servidor');
    }
}

// Handle consultation form submission
async function handleConsultaSubmit(e) {
    e.preventDefault();
    
    const clienteId = parseInt(document.getElementById('clienteConsulta').value);
    const data = document.getElementById('dataConsulta').value;
    const hora = document.getElementById('horaConsulta').value;
    const observacao = document.getElementById('observacaoConsulta').value;
    
    try {
        const response = await fetch(`${API_BASE_URL}/consultas`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                cliente_id: clienteId,
                data: data,
                hora: hora,
                observacao: observacao
            })
        });
        
        const result = await response.json();
        
        if (response.ok) {
            await loadConsultas();
            closeModal('consultaModal');
            document.getElementById('consultaForm').reset();
        } else {
            alert(result.error || 'Erro ao agendar consulta');
        }
    } catch (error) {
        console.error('Erro ao agendar consulta:', error);
        alert('Erro ao conectar com o servidor');
    }
}

// Format date for display
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR');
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

// Update index.html to use the new script
// Add this to index.html head section:
// <script src="script_api.js"></script>
// And remove the old script.js reference
