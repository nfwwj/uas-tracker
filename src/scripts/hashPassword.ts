import { parseArgs } from 'node:util';
import bcrypt from 'bcrypt';

const { values } = parseArgs({
  options: {
    password: { type: 'string', short: 'p' },
  },
});

if (!values.password) {
  console.error('Usage: npm run hash -- --password <password>');
  process.exit(1);
} else if (values.password.length < 8) {
  console.error('Password needs to be at least 8 characters.');
  process.exit(1);
}

const hashedPassword = bcrypt.hashSync(values.password, 12);
console.log(hashedPassword);
