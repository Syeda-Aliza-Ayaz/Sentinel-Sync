-- test_seed.sql
-- Mock data to sanity-check the schema. Run manually or let docker-compose
-- auto-run it on container init (see docker-compose.db.yml volumes).

INSERT INTO users (name, email, password_hash) VALUES
('Aliza Ayaz', 'aliza@example.com', '$2b$12$examplehashvalue1'),
('Ahmed Raza', 'ahmed@example.com', '$2b$12$examplehashvalue2');

INSERT INTO services (service_name, status, last_updated_by) VALUES
('Central Lab',   'Available',  1),   -- last_updated_by = 1 → Aliza
('Campus Café',   'Low Stock',  2),   -- last_updated_by = 2 → Ahmed
('3D Print Lab',  'Maintenance', 1);

INSERT INTO notices (title, body, posted_by) VALUES
('Library extended hours', 'The main library will stay open until midnight during finals week.', 1),
('3D Print Lab maintenance', 'The 3D Print Lab is offline for maintenance until Friday.', 2);

-- ── Manual constraint tests — run these ONE AT A TIME yourself in a SQL client
-- to prove the constraints actually work. Each should FAIL. If it succeeds,
-- your schema has a bug.

-- 1. Duplicate email should be rejected (UNIQUE constraint):
-- INSERT INTO users (name, email, password_hash) VALUES ('Fake', 'aliza@example.com', 'x');

-- 2. Invalid status should be rejected (CHECK constraint):
-- INSERT INTO services (service_name, status) VALUES ('Test Room', 'Broken');

-- 3. Referencing a non-existent user should be rejected (FOREIGN KEY constraint):
-- INSERT INTO services (service_name, status, last_updated_by) VALUES ('Ghost Room', 'Available', 999);
