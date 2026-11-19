import sqlite3

con = sqlite3.connect('chronos_forensics.db')
con.execute("""
CREATE TABLE IF NOT EXISTS suspects (
    id VARCHAR(128) NOT NULL PRIMARY KEY,
    case_number VARCHAR(64) NOT NULL,
    name VARCHAR(256) NOT NULL,
    alias VARCHAR(128),
    role VARCHAR(128),
    threat_level VARCHAR(32),
    gait_match_confidence FLOAT,
    alibi_status VARCHAR(64),
    avatar_url TEXT,
    known_location TEXT,
    vehicle TEXT,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
""")

con.execute("""
INSERT OR REPLACE INTO suspects (id, case_number, name, alias, role, threat_level, gait_match_confidence, alibi_status, avatar_url, known_location, vehicle, notes)
VALUES 
('SUSPECT-001', 'CASE-MH-8821', 'Sameer "Cipher" Khan', 'The Keymaster', 'Primary Suspect', 'CRITICAL', 94.2, 'BUSTED_SMT', 'https://lh3.googleusercontent.com/aida-public/AB6AXuArAMytL9bgRtmaP7qDwx32pPsXfrClLVi1xZm0LYdL5qptJFkUZy5gelhJmG-w0616Qtqmp0hPk9WWGpBmZ2zsrnDkReeHmyxlUI-CE6X81kmcZRbbXihEEv1T2RxccQZnngY1ISDuvx_86D_0_Z6Ym9NxU2V9UI1pAKZ2rbrAx8qtmNPjJk0oxe_p0wUP0SNghTXyqH8g0ZcDhHyIT4hQbwmgk2Xg6EmEoL0ANpMFHYy0AN5Isg2N', 'Powai Hiranandani, Mumbai // Last ping 23:42:10 IST', '2023 Black Mahindra XUV700 (Plate: MH 02 FB 7091)', 'Alibi claimed attendance at Powai café at 23:42 IST.'),
('SUSPECT-002', 'CASE-MH-8821', 'Riya Sen', 'Proxy-9', 'Co-Conspirator', 'HIGH', 61.8, 'CONTRADICTED', 'https://lh3.googleusercontent.com/aida-public/AB6AXuAWm_8Wp6wKa2LklynZ9PrwvGay1qEN8Mg_a9cuJuBZuNR-Z5psCoHuv4HQ9Py_8bzi4Xcbdve1OznMpuKxQx91UHmvtgyS4z-iNOIeVXKHXbx5qT0nofBeCdcS23lC8cf9kAucDEkHWwmEzKwHJZVe6VUnYok37qEuE5WJ_vR6Jhw1tc1OZAe74cwokvFGmwtu8B-POAGyuR9liu-BZZO7gbrIKlF4uRirQw1vNUKnbcON5CowIqLe', 'Vashi Infotech Park, Navi Mumbai', 'White Hyundai Creta (MH 43 BD 1920)', 'Supplied customized BadUSB keystroke injector.')
""")
con.commit()
print("Suspects in chronos_forensics.db:", con.execute("SELECT count(*) FROM suspects").fetchone()[0])
con.close()
