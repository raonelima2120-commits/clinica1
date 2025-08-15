import sqlite3
from datetime import datetime

# ---------- Funções do Banco de Dados ----------
def criar_tabelas():
    conn = sqlite3.connect("clinica.db")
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

# ---------- Cadastro de Cliente ----------
def cadastrar_cliente():
    nome = input("Nome do cliente: ")
    telefone = input("Telefone: ")
    email = input("Email (opcional): ")

    conn = sqlite3.connect("clinica.db")
    cursor = conn.cursor()
    cursor.execute("INSERT INTO clientes (nome, telefone, email) VALUES (?, ?, ?)",
                   (nome, telefone, email))
    conn.commit()
    conn.close()
    print("✅ Cliente cadastrado com sucesso!")

# ---------- Listar Clientes ----------
def listar_clientes():
    conn = sqlite3.connect("clinica.db")
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM clientes")
    clientes = cursor.fetchall()
    conn.close()

    if not clientes:
        print("⚠️ Nenhum cliente cadastrado.")
        return

    print("\n📋 Lista de Clientes:")
    for cliente in clientes:
        print(f"ID: {cliente[0]} | Nome: {cliente[1]} | Tel: {cliente[2]} | Email: {cliente[3]}")

# ---------- Agendar Consulta ----------
def agendar_consulta():
    listar_clientes()
    cliente_id = input("\nDigite o ID do cliente para agendar: ")

    data = input("Data da consulta (YYYY-MM-DD): ")
    hora = input("Hora da consulta (HH:MM): ")
    observacao = input("Observação (opcional): ")

    # Validação da data
    try:
        datetime.strptime(data, "%Y-%m-%d")
        datetime.strptime(hora, "%H:%M")
    except ValueError:
        print("❌ Data ou hora inválida!")
        return

    conn = sqlite3.connect("clinica.db")
    cursor = conn.cursor()
    cursor.execute("INSERT INTO consultas (cliente_id, data, hora, observacao) VALUES (?, ?, ?, ?)",
                   (cliente_id, data, hora, observacao))
    conn.commit()
    conn.close()
    print("✅ Consulta agendada com sucesso!")

# ---------- Listar Consultas ----------
def listar_consultas():
    conn = sqlite3.connect("clinica.db")
    cursor = conn.cursor()
    cursor.execute("""
    SELECT consultas.id, clientes.nome, consultas.data, consultas.hora, consultas.observacao
    FROM consultas
    JOIN clientes ON consultas.cliente_id = clientes.id
    ORDER BY consultas.data, consultas.hora
    """)
    consultas = cursor.fetchall()
    conn.close()

    if not consultas:
        print("⚠️ Nenhuma consulta agendada.")
        return

    print("\n📅 Consultas Agendadas:")
    for consulta in consultas:
        print(f"ID: {consulta[0]} | Cliente: {consulta[1]} | Data: {consulta[2]} | Hora: {consulta[3]} | Obs: {consulta[4]}")

# ---------- Menu ----------
def menu():
    criar_tabelas()
    while True:
        print("\n=== Sistema Clínica Odontológica ===")
        print("1️⃣ - Cadastrar Cliente")
        print("2️⃣ - Listar Clientes")
        print("3️⃣ - Agendar Consulta")
        print("4️⃣ - Listar Consultas")
        print("5️⃣ - Sair")

        opcao = input("Escolha uma opção: ")

        if opcao == "1":
            cadastrar_cliente()
        elif opcao == "2":
            listar_clientes()
        elif opcao == "3":
            agendar_consulta()
        elif opcao == "4":
            listar_consultas()
        elif opcao == "5":
            print("🚪 Saindo...")
            break
        else:
            print("❌ Opção inválida! Tente novamente.")

if __name__ == "__main__":
    menu()
