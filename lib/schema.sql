-- ================================================
-- Wind Turbine Monitor Database Schema
-- Database: PostgreSQL (Neon)
-- ================================================

-- Drop existing tables if they exist (for fresh setup)
-- DROP TABLE IF EXISTS sensor_data CASCADE;
-- DROP TABLE IF EXISTS sessions CASCADE;
-- DROP TABLE IF EXISTS users CASCADE;

-- ================================================
-- USERS TABLE
-- Stores user accounts with location information
-- ================================================
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100),
    address TEXT NOT NULL,
    city VARCHAR(100),
    state VARCHAR(100),
    pincode VARCHAR(10),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ================================================
-- SESSIONS TABLE
-- Manages user login sessions
-- ================================================
CREATE TABLE IF NOT EXISTS sessions (
    id SERIAL PRIMARY KEY,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(50) REFERENCES users(username) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL
);

-- ================================================
-- SENSOR DATA TABLE
-- Stores all wind turbine sensor readings
-- ================================================
CREATE TABLE IF NOT EXISTS sensor_data (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) REFERENCES users(username) ON DELETE CASCADE,
    input_power DECIMAL(10, 2) DEFAULT 0,
    output_power DECIMAL(10, 2) DEFAULT 0,
    wind_speed DECIMAL(10, 2) DEFAULT 0,
    temperature DECIMAL(10, 2) DEFAULT 0,
    humidity DECIMAL(10, 2) DEFAULT 0,
    carbon_saved DECIMAL(10, 2) DEFAULT 0,
    co2_reduced DECIMAL(10, 2) DEFAULT 0,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ================================================
-- INDEXES FOR PERFORMANCE
-- ================================================

-- Index for faster sensor data queries by username
CREATE INDEX IF NOT EXISTS idx_sensor_username ON sensor_data(username);

-- Index for faster sensor data queries by time
CREATE INDEX IF NOT EXISTS idx_sensor_recorded_at ON sensor_data(recorded_at);

-- Index for faster session lookups
CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(session_token);

-- Index for faster session expiry checks
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);

-- Composite index for username + time queries
CREATE INDEX IF NOT EXISTS idx_sensor_user_time ON sensor_data(username, recorded_at DESC);

-- ================================================
-- COMMENTS (Documentation)
-- ================================================

COMMENT ON TABLE users IS 'User accounts with turbine location information';
COMMENT ON TABLE sessions IS 'Active user sessions for authentication';
COMMENT ON TABLE sensor_data IS 'Wind turbine sensor readings over time';

COMMENT ON COLUMN users.username IS 'Unique username for login';
COMMENT ON COLUMN users.address IS 'Physical address where turbine is installed';
COMMENT ON COLUMN sensor_data.input_power IS 'Input power from wind turbine in Watts';
COMMENT ON COLUMN sensor_data.output_power IS 'Output power after inverter in Watts';
COMMENT ON COLUMN sensor_data.wind_speed IS 'Wind speed in meters per second';
COMMENT ON COLUMN sensor_data.carbon_saved IS 'Cumulative carbon saved in kg';
COMMENT ON COLUMN sensor_data.co2_reduced IS 'Cumulative CO2 reduced in kg';
