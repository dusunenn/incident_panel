CREATE TABLE IF NOT EXISTS services (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'operational',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

INSERT INTO services (name, description, status) VALUES
('API Gateway', 'Main API endpoint', 'operational'),
('Database', 'PostgreSQL cluster', 'operational'),
('Cache', 'Redis cache layer', 'operational'),
('Worker', 'Background job processor', 'operational');
