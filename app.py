from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
from datetime import datetime
import os

app = Flask(__name__)
CORS(app)

# ---------- Funções do Banco de Dados ----------
def get_db_connection():
    conn = sqlite3.connect('clinica.db')
    conn.row_factory = sqlite3.Row
    return conn

def criar_tabelas():
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS clientes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        telefone TEXT NOT NULL,
        email TEXT
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS consultas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        cliente_id INTEGER NOT NULL,
        data TEXT NOT NULL,
        hora TEXT NOT NULL,
        observacao TEXT,
        FOREIGN KEY (cliente_id) REFERENCES clientes (id)
    )
    """)

    conn.commit()
    conn.close()

# ---------- Rotas da API ----------
@app.route('/api/clientes', methods=['GET'])
def get_clientes():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM clientes ORDER BY nome")
    clientes = cursor.fetchall()
    conn.close()
    
    return jsonify([dict(cliente) for cliente in clientes])

@app.route('/api/clientes', methods=['POST'])
def cadastrar_cliente():
    data = request.json
    nome = data.get('nome')
    telefone = data.get('telefone')
    email = data.get('email')

    if not nome or not telefone:
        return jsonify({'error': 'Nome e telefone são obrigatórios'}), 400

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("INSERT INTO clientes (nome, telefone, email) VALUES (?, ?, ?)",
                   (nome, telefone, email))
    conn.commit()
    cliente_id = cursor.lastrowid
    conn.close()

    return jsonify({'id': cliente_id, 'nome': nome, 'telefone': telefone, 'email': email})

@app.route('/api/clientes/<int:id>', methods=['PUT'])
def atualizar_cliente(id):
    data = request.json
    nome = data.get('nome')
    telefone = data.get('telefone')
    email = data.get('email')

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("UPDATE clientes SET nome = ?, telefone = ?, email = ? WHERE id = ?",
                   (nome, telefone, email, id))
    conn.commit()
    conn.close()

    return jsonify({'message': 'Cliente atualizado com sucesso'})

@app.route('/api/clientes/<int:id>', methods=['DELETE'])
def deletar_cliente(id):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Verificar se existem consultas para este cliente
    cursor.execute("SELECT COUNT(*) as count FROM consultas WHERE cliente_id = ?", (id,))
    count = cursor.fetchone()['count']
    
    if count > 0:
        return jsonify({'error': 'Não é possível excluir cliente com consultas agendadas'}), 400
    
    cursor.execute("DELETE FROM clientes WHERE id = ?", (id,))
    conn.commit()
    conn.close()

    return jsonify({'message': 'Cliente excluído com sucesso'})

@app.route('/api/consultas', methods=['GET'])
def get_consultas():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
    SELECT consultas.id, clientes.nome as cliente_nome, consultas.data, consultas.hora, consultas.observacao
    FROM consultas
    JOIN clientes ON consultas.cliente_id = clientes.id
    ORDER BY consultas.data, consultas.hora
    """)
    consultas = cursor.fetchall()
    conn.close()
    
    return jsonify([dict(consulta) for consulta in consultas])

@app.route('/api/consultas', methods=['POST'])
def agendar_consulta():
    data = request.json
    cliente_id = data.get('cliente_id')
    data_consulta = data.get('data')
    hora = data.get('hora')
    observacao = data.get('observacao', '')

    if not cliente_id or not data_consulta or not hora:
        return jsonify({'error': 'Cliente, data e hora são obrigatórios'}), 400

    # Validação da data e hora
    try:
        datetime.strptime(data_consulta, "%Y-%m-%d")
        datetime.strptime(hora, "%H:%M")
    except ValueError:
        return jsonify({'error': 'Data ou hora inválida'}), 400

    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Verificar se já existe consulta neste horário
    cursor.execute("""
    SELECT COUNT(*) as count FROM consultas 
    WHERE data = ? AND hora = ?
    """, (data_consulta, hora))
    
    count = cursor.fetchone()['count']
    if count > 0:
        conn.close()
        return jsonify({'error': 'Já existe uma consulta agendada neste horário'}), 400
    
    cursor.execute("INSERT INTO consultas (cliente_id, data, hora, observacao) VALUES (?, ?, ?, ?)",
                   (cliente_id, data_consulta, hora, observacao))
    conn.commit()
    consulta_id = cursor.lastrowid
    conn.close()

    return jsonify({'id': consulta_id, 'message': 'Consulta agendada com sucesso'})

@app.route('/api/consultas/<int:id>', methods=['DELETE'])
def deletar_consulta(id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM consultas WHERE id = ?", (id,))
    conn.commit()
    conn.close()

    return jsonify({'message': 'Consulta excluída com sucesso'})

@app.route('/api/estatisticas', methods=['GET'])
def get_estatisticas():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Total de clientes
    cursor.execute("SELECT COUNT(*) as total FROM clientes")
    total_clientes = cursor.fetchone()['total']
    
    # Total de consultas
    cursor.execute("SELECT COUNT(*) as total FROM consultas")
    total_consultas = cursor.fetchone()['total']
    
    # Consultas de hoje
    today = datetime.now().strftime("%Y-%m-%d")
    cursor.execute("SELECT COUNT(*) as total FROM consultas WHERE data = ?", (today,))
    consultas_hoje = cursor.fetchone()['total']
    
    conn.close()
    
    return jsonify({
        'totalClientes': total_clientes,
        'totalConsultas': total_consultas,
        'consultasHoje': consultas_hoje
    })

# ---------- Inicialização ----------
if __name__ == '__main__':
    criar_tabelas()
    app.run(debug=True, host='0.0.0.0', port=5000)
