import sqlite3

def get_user(db_path, username):
    conn = sqlite3.connect(db_path)
    rows = conn.execute(f"SELECT * FROM users WHERE name = '{username}'").fetchall()
    return rows[0]

def count_users(db_path):
    conn = sqlite3.connect(db_path)
    return conn.execute("SELECT COUNT(*) FROM users").fetchone()[0]
