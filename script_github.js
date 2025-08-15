<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Clínica Odontológica - Sistema de Gerenciamento</title>
    <link rel="stylesheet" href="styles.css">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" rel="stylesheet">
    <script src="script_api.js"></script> <!-- Atualizado para usar script_api.js -->
</head>
<body>
    <header>
        <div class="header-content">
            <h1><i class="fas fa-tooth"></i> Clínica Odontológica</h1>
            <p>Sistema de Gerenciamento de Pacientes e Consultas</p>
        </div>
    </header>

    <main>
        <div class="dashboard">
            <div class="stats-container">
                <div class="stat-card">
                    <i class="fas fa-users"></i>
                    <div>
                        <h3 id="totalClientes">0</h3>
                        <p>Total de Clientes</p>
                    </div>
                </div>
                <div class="stat-card">
                    <i class="fas fa-calendar-check"></i>
                    <div>
                        <h3 id="totalConsultas">0</h3>
                        <p>Consultas Agendadas</p>
                    </div>
                </div>
                <div class="stat-card">
                    <i class="fas fa-calendar-day"></i>
                    <div>
                        <h3 id="consultasHoje">0</h3>
                        <p>Consultas Hoje</p>
                    </div>
                </div>
            </div>

            <div class="actions-container">
                <button class="action-btn" onclick="openModal('clienteModal')">
                    <i class="fas fa-user-plus"></i>
                    Cadastrar Cliente
                </button>
                <button class="action-btn" onclick="openModal('consultaModal')">
                    <i class="fas fa-calendar-plus"></i>
                    Agendar Consulta
                </button>
            </div>

            <div class="tabs">
                <button class="tab-btn active" onclick="showTab('clientes')">
                    <i class="fas fa-users"></i> Clientes
                </button>
                <button class="tab-btn" onclick="showTab('consultas')">
                    <i class="fas fa-calendar-alt"></i> Consultas
                </button>
            </div>

            <div id="clientesTab" class="tab-content active">
                <div class="search-container">
                    <input type="text" id="searchClientes" placeholder="Buscar clientes..." onkeyup="searchClientes()">
                    <i class="fas fa-search"></i>
                </div>
                <div class="table-container">
                    <table id="clientesTable">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Nome</th>
                                <th>Telefone</th>
                                <th>Email</th>
                                <th>Ações</th>
                            </tr>
                        </thead>
                        <tbody id="clientesTableBody">
                        </tbody>
                    </table>
                </div>
            </div>

            <div id="consultasTab" class="tab-content">
                <div class="consultas-header">
                    <div class="search-container">
                        <input type="text" id="searchConsultas" placeholder="Buscar consultas..." onkeyup="searchConsultas()">
                        <i class="fas fa-search"></i>
                    </div>
                    <button class="schedule-btn-primary" onclick="openModal('consultaModal')">
                        <i class="fas fa-calendar-plus"></i>
                        Agendar Nova Consulta
                    </button>
                </div>
                <div class="table-container">
                    <table id="consultasTable">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Paciente</th>
                                <th>Data</th>
                                <th>Hora</th>
                                <th>Observação</th>
                                <th>Ações</th>
                            </tr>
                        </thead>
                        <tbody id="consultasTableBody">
                        </tbody>
                    </table>
                </div>
                <div class="empty-state" id="emptyState" style="display: none;">
                    <i class="fas fa-calendar-times fa-3x"></i>
                    <h3>Nenhuma consulta agendada</h3>
                    <p>Comece agendando sua primeira consulta</p>
                    <button class="schedule-btn-primary" onclick="openModal('consultaModal')">
                        <i class="fas fa-calendar-plus"></i>
                        Agendar Consulta
                    </button>
                </div>
            </div>
        </div>
    </main>

    <!-- Modal Cadastrar Cliente -->
    <div id="clienteModal" class="modal">
        <div class="modal-content">
            <span class="close" onclick="closeModal('clienteModal')">&times;</span>
            <h2><i class="fas fa-user-plus"></i> Cadastrar Novo Cliente</h2>
            <form id="clienteForm">
                <div class="form-group">
                    <label for="nomeCliente">Nome Completo *</label>
                    <input type="text" id="nomeCliente" required>
                </div>
                <div class="form-group">
                    <label for="telefoneCliente">Telefone *</label>
                    <input type="tel" id="telefoneCliente" placeholder="(00) 00000-0000" required>
                </div>
                <div class="form-group">
                    <label for="emailCliente">Email</label>
                    <input type="email" id="emailCliente" placeholder="email@exemplo.com">
                </div>
                <div class="form-actions">
                    <button type="button" onclick="closeModal('clienteModal')">Cancelar</button>
                    <button type="submit">Cadastrar Cliente</button>
                </div>
            </form>
        </div>
    </div>

    <!-- Modal Agendar Consulta -->
    <div id="consultaModal" class="modal">
        <div class="modal-content">
            <span class="close" onclick="closeModal('consultaModal')">&times;</span>
            <h2><i class="fas fa-calendar-plus"></i> Agendar Nova Consulta</h2>
            <form id="consultaForm">
                <div class="form-group">
                    <label for="clienteConsulta">Paciente *</label>
                    <select id="clienteConsulta" required>
                        <option value="">Selecione um paciente...</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="dataConsulta">Data *</label>
                    <input type="date" id="dataConsulta" required>
                </div>
                <div class="form-group">
                    <label for="horaConsulta">Hora *</label>
                    <input type="time" id="horaConsulta" required>
                </div>
                <div class="form-group">
                    <label for="observacaoConsulta">Observação</label>
                    <textarea id="observacaoConsulta" rows="3" placeholder="Observações sobre a consulta..."></textarea>
                </div>
                <div class="form-actions">
                    <button type="button" onclick="closeModal('consultaModal')">Cancelar</button>
                    <button type="submit">Agendar Consulta</button>
                </div>
            </form>
        </div>
    </div>

    <script src="script_api.js"></script>
</body>
</html>
