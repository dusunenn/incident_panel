CREATE TABLE IF NOT EXISTS incidents (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    severity VARCHAR(20) DEFAULT 'low',
    status VARCHAR(20) DEFAULT 'open',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_incidents_status ON incidents(status);
CREATE INDEX IF NOT EXISTS idx_incidents_severity ON incidents(severity);

CREATE TABLE IF NOT EXISTS services (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'operational',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Services
INSERT INTO services (name, description, status) VALUES
('API Gateway', 'Main API endpoint for all client requests', 'operational'),
('Database', 'PostgreSQL primary cluster', 'operational'),
('Cache', 'Redis cache layer', 'operational'),
('Worker', 'Background job processor', 'operational'),
('CDN', 'Content delivery network', 'operational'),
('Auth Service', 'Authentication and authorization', 'operational'),
('Email Service', 'Transactional email delivery', 'degraded'),
('Search', 'Elasticsearch cluster', 'operational');

-- Sample incidents
INSERT INTO incidents (title, description, severity, status, created_at) VALUES
('Database connection timeout', 'Users experiencing slow response times due to database connection pool exhaustion', 'high', 'resolved', NOW() - INTERVAL '7 days'),
('CDN cache invalidation failure', 'Static assets not updating after deployment', 'medium', 'resolved', NOW() - INTERVAL '6 days'),
('API rate limiting triggered', 'Multiple clients hitting rate limits due to misconfigured thresholds', 'low', 'resolved', NOW() - INTERVAL '5 days'),
('Authentication service latency', 'Login requests taking longer than usual', 'high', 'resolved', NOW() - INTERVAL '4 days'),
('Search indexing delay', 'New content not appearing in search results for 30+ minutes', 'medium', 'resolved', NOW() - INTERVAL '3 days'),
('Email delivery delays', 'Transactional emails delayed by up to 15 minutes', 'medium', 'investigating', NOW() - INTERVAL '1 day'),
('Memory leak in worker service', 'Worker pods restarting due to OOM kills', 'high', 'investigating', NOW() - INTERVAL '12 hours'),
('Increased error rate on checkout', 'Payment processing showing elevated 500 errors', 'critical', 'open', NOW() - INTERVAL '2 hours'),
('SSL certificate expiring soon', 'Wildcard certificate expires in 7 days', 'low', 'open', NOW() - INTERVAL '1 hour');
