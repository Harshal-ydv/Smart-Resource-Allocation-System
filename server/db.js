import dotenv from 'dotenv';
import { Sequelize } from 'sequelize';

dotenv.config({ path: '../.env' });
if (!process.env.DATABASE_URL) {
  dotenv.config();
}

export const sequelize = new Sequelize(process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/respondnow', {
  dialect: 'postgres',
  logging: false,
});

export async function initDb() {
  try {
    await sequelize.authenticate();
    await sequelize.query('CREATE EXTENSION IF NOT EXISTS postgis;');
    await sequelize.sync({ alter: true });
    console.log('Database connected and synced');
  } catch (error) {
    console.error('Database init failed:', error.message);
    process.exit(1);
  }
}

if (process.argv[1]?.includes('db.js')) {
  initDb().then(() => process.exit(0));
}
