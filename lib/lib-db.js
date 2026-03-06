import { neon } from '@neondatabase/serverless';

// Initialize connection
const sql = neon(process.env.DATABASE_URL);

// ========================================
// USER FUNCTIONS
// ========================================

export async function createUser({ username, password, email, address, city, state, pincode }) {
  try {
    const result = await sql`
      INSERT INTO users (username, password, email, address, city, state, pincode)
      VALUES (${username}, ${password}, ${email}, ${address}, ${city}, ${state}, ${pincode})
      RETURNING username, email, address, city, state, pincode, created_at
    `;
    return result[0];
  } catch (error) {
    if (error.message.includes('duplicate key')) {
      throw new Error('Username already exists');
    }
    throw error;
  }
}

export async function getUserByUsername(username) {
  const result = await sql`
    SELECT * FROM users WHERE username = ${username}
  `;
  return result[0] || null;
}

export async function getAllUsers() {
  const result = await sql`
    SELECT username, address, city, state, created_at 
    FROM users 
    ORDER BY created_at DESC
  `;
  return result;
}

// ========================================
// SESSION FUNCTIONS
// ========================================

export async function createSession(username) {
  const sessionToken = `session_${Math.random().toString(36).substr(2, 9)}_${Date.now()}`;
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

  await sql`
    INSERT INTO sessions (session_token, username, expires_at)
    VALUES (${sessionToken}, ${username}, ${expiresAt})
  `;
  
  return sessionToken;
}

export async function getSession(sessionToken) {
  const result = await sql`
    SELECT * FROM sessions 
    WHERE session_token = ${sessionToken} 
    AND expires_at > NOW()
  `;
  return result[0] || null;
}

export async function deleteSession(sessionToken) {
  await sql`
    DELETE FROM sessions WHERE session_token = ${sessionToken}
  `;
}

export async function cleanExpiredSessions() {
  await sql`
    DELETE FROM sessions WHERE expires_at < NOW()
  `;
}

// ========================================
// SENSOR DATA FUNCTIONS
// ========================================

export async function saveSensorData({ 
  username, 
  inputPower, 
  outputPower, 
  windSpeed, 
  temperature, 
  humidity, 
  carbonSaved, 
  co2Reduced 
}) {
  await sql`
    INSERT INTO sensor_data 
    (username, input_power, output_power, wind_speed, temperature, humidity, carbon_saved, co2_reduced)
    VALUES (${username}, ${inputPower}, ${outputPower}, ${windSpeed}, ${temperature}, ${humidity}, ${carbonSaved}, ${co2Reduced})
  `;
}

export async function getCurrentData(username) {
  const result = await sql`
    SELECT 
      input_power, 
      output_power, 
      wind_speed, 
      temperature, 
      humidity, 
      carbon_saved, 
      co2_reduced,
      recorded_at
    FROM sensor_data 
    WHERE username = ${username}
    ORDER BY recorded_at DESC 
    LIMIT 1
  `;
  return result[0] || null;
}

export async function getHistoricalData(username, limit = 100) {
  const result = await sql`
    SELECT 
      input_power, 
      output_power, 
      wind_speed, 
      temperature, 
      humidity,
      TO_CHAR(recorded_at, 'HH24:MI') as time,
      recorded_at
    FROM sensor_data 
    WHERE username = ${username}
    ORDER BY recorded_at DESC 
    LIMIT ${limit}
  `;
  return result.reverse(); // Show oldest first for charts
}

export async function deleteOldData(daysToKeep = 30) {
  await sql`
    DELETE FROM sensor_data 
    WHERE recorded_at < NOW() - INTERVAL '${daysToKeep} days'
  `;
}

// ========================================
// STATISTICS FUNCTIONS (Optional)
// ========================================

export async function getUserStats(username) {
  const result = await sql`
    SELECT 
      COUNT(*) as total_readings,
      MAX(carbon_saved) as total_carbon_saved,
      AVG(input_power) as avg_input_power,
      AVG(output_power) as avg_output_power,
      AVG(wind_speed) as avg_wind_speed,
      MAX(recorded_at) as last_reading
    FROM sensor_data 
    WHERE username = ${username}
  `;
  return result[0];
}
