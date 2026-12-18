-- Separate databases and users per service on a single PostgreSQL instance.
-- Passwords here are for local docker-compose development only.

CREATE USER log_user WITH PASSWORD 'log_dev_pass';
CREATE DATABASE log_db OWNER log_user;

CREATE USER dept_user WITH PASSWORD 'dept_dev_pass';
CREATE DATABASE dept_db OWNER dept_user;

CREATE USER monitor_user WITH PASSWORD 'monitor_dev_pass';
CREATE DATABASE monitor_db OWNER monitor_user;

CREATE USER w1_user WITH PASSWORD 'w1_dev_pass';
CREATE DATABASE w1_db OWNER w1_user;

CREATE USER w2_user WITH PASSWORD 'w2_dev_pass';
CREATE DATABASE w2_db OWNER w2_user;
