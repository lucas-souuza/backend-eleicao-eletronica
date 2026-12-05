import 'reflect-metadata';
import 'dotenv/config';

import { DataSource } from 'typeorm';

const dataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,

  // SSL ligado por padrão (Neon, Render etc.). Use DATABASE_SSL=false para um Postgres local sem SSL.
  ssl: process.env.DATABASE_SSL !== 'false',

  entities: [__dirname + '/../modules/**/*.entity{.ts,.js}'],

  migrations: [__dirname + '/migrations/*{.ts,.js}'],

  synchronize: false,
  migrationsRun: false,
});

export default dataSource;
