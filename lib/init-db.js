const { neon } = require('@neondatabase/serverless');
const fs = require('fs');
const path = require('path');

async function initDatabase() {
  // Check if DATABASE_URL is set
  if (!process.env.DATABASE_URL) {
    console.error('❌ ERROR: DATABASE_URL environment variable is not set!');
    console.log('\n📝 To fix this:');
    console.log('1. Go to Vercel Dashboard');
    console.log('2. Your Project → Settings → Environment Variables');
    console.log('3. Copy the DATABASE_URL value');
    console.log('4. Create a .env file in your project root:');
    console.log('   DATABASE_URL=postgresql://...');
    console.log('\nOr run: vercel env pull');
    process.exit(1);
  }

  const sql = neon(process.env.DATABASE_URL);
  
  console.log('╔════════════════════════════════════════╗');
  console.log('║  Neon Database Initialization          ║');
  console.log('╚════════════════════════════════════════╝\n');
  
  try {
    // Test connection
    console.log('🔌 Testing database connection...');
    await sql`SELECT NOW()`;
    console.log('✅ Database connected successfully!\n');

    // Read schema file
    const schemaPath = path.join(__dirname, '../lib/schema.sql');
    
    if (!fs.existsSync(schemaPath)) {
      console.error(`❌ Schema file not found at: ${schemaPath}`);
      console.log('Make sure lib/schema.sql exists in your project');
      process.exit(1);
    }

    const schema = fs.readFileSync(schemaPath, 'utf8');
    console.log('📖 Schema file loaded\n');
    
    // Split into individual statements (by semicolon)
    const statements = schema
      .split(';')
      .map(s => s.trim())
      .filter(s => s && !s.startsWith('--'));
    
    console.log(`📊 Executing ${statements.length} SQL statements...\n`);

    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      
      if (statement.trim()) {
        try {
          await sql(statement);
          
          // Extract table/index name from statement for better logging
          let action = 'Executed';
          if (statement.includes('CREATE TABLE')) {
            const match = statement.match(/CREATE TABLE.*?(\w+)/i);
            action = `✅ Created table: ${match ? match[1] : 'unknown'}`;
          } else if (statement.includes('CREATE INDEX')) {
            const match = statement.match(/CREATE INDEX.*?(\w+)/i);
            action = `✅ Created index: ${match ? match[1] : 'unknown'}`;
          } else if (statement.includes('COMMENT')) {
            action = `📝 Added comment`;
          }
          
          console.log(`${i + 1}/${statements.length} ${action}`);
        } catch (error) {
          // Some errors are okay (like "already exists")
          if (error.message.includes('already exists')) {
            console.log(`${i + 1}/${statements.length} ⚠️  Already exists (skipped)`);
          } else {
            throw error;
          }
        }
      }
    }
    
    console.log('\n╔════════════════════════════════════════╗');
    console.log('║  ✅ Database Initialized Successfully! ║');
    console.log('╚════════════════════════════════════════╝\n');
    
    // Show created tables
    console.log('📊 Database Tables:');
    const tables = await sql`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `;
    
    tables.forEach(t => {
      console.log(`   • ${t.table_name}`);
    });
    
    console.log('\n🎉 Ready to use! You can now:');
    console.log('   1. Deploy to Vercel: git push');
    console.log('   2. Test locally: npm run dev');
    console.log('   3. Register users via the web interface\n');
    
  } catch (error) {
    console.error('\n❌ Error initializing database:');
    console.error(error.message);
    console.error('\nFull error:', error);
    process.exit(1);
  }
}

// Run initialization
console.log('Starting database initialization...\n');
initDatabase();
