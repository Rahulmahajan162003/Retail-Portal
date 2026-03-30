const bcrypt = require('bcryptjs');
console.log('Starting hash...');
bcrypt.hash('password123', 10).then(hash => {
  console.log('Hash:', hash);
  process.exit(0);
}).catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
