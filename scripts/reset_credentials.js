const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

// Parse .env.local
const envContent = fs.readFileSync(path.join(__dirname, '../.env.local'), 'utf8');
const env = {};
envContent.split('\n').forEach(line => {
  const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
  if (match) {
    let value = match[2] || '';
    value = value.trim().replace(/^['"](.*)['"]$/, '$1');
    env[match[1]] = value;
  }
});

const supabase = createClient(env['NEXT_PUBLIC_SUPABASE_URL'], env['SUPABASE_SERVICE_ROLE_KEY']);

async function updatePasswords() {
  const commonPassword = 'Password123';
  const targets = [
    { email: 'admin@test.com', role: 'admin' },
    { email: 'security@test.com', role: 'security' },
    { email: 'resident@test.com', role: 'resident' },
    { email: 'mahirsiam2004@gmail.com', role: 'resident' }
  ];

  console.log('--- Setting Credentials to: ' + commonPassword + ' ---');
  const { data: { users } } = await supabase.auth.admin.listUsers();

  for (const t of targets) {
    const user = users.find(u => u.email === t.email);
    if (user) {
      const { error } = await supabase.auth.admin.updateUserById(user.id, {
        password: commonPassword,
        email_confirm: true
      });
      if (error) {
        console.error('❌ Error updating ' + t.email + ':', error.message);
      } else {
        console.log('✅ ' + t.email + ' (' + t.role + ') -> ' + commonPassword);
      }
    }
  }
}

updatePasswords().catch(console.error);
