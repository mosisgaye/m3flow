// test/setup-test.ts
import * as dotenv from 'dotenv';
import * as path from 'path';
import { PrismaClient } from '@prisma/client';
import { execSync } from 'child_process';

// 1. Configuration initiale
const testEnvPath = path.resolve(process.cwd(), '.env.test');
dotenv.config({ path: testEnvPath });

let TEST_DATABASE_URL = process.env.TEST_DATABASE_URL;
if (!TEST_DATABASE_URL) {
  console.warn('TEST_DATABASE_URL not defined in .env.test, using default test database');
  TEST_DATABASE_URL = "postgresql://postgres:postgres@localhost:5432/my_app_test?schema=public";
  process.env.TEST_DATABASE_URL = TEST_DATABASE_URL;
  process.env.DATABASE_URL = TEST_DATABASE_URL;
}

// 3. Génération d'un identifiant unique pour l'isolation
const uniqueSchema = `test_${Date.now()}`;
const prisma = new PrismaClient();

// 4. Configuration globale avant les tests
export default async () => {
  // Création du schéma de test
  await prisma.$executeRawUnsafe(`CREATE SCHEMA IF NOT EXISTS "${uniqueSchema}"`);
  
  // Application des migrations sur le schéma dédié
  const dbUrl = `${TEST_DATABASE_URL}&schema=${uniqueSchema}`;
  process.env.DATABASE_URL = dbUrl;
  
  execSync('npx prisma migrate deploy', {
    env: { ...process.env, DATABASE_URL: dbUrl },
    stdio: 'inherit'
  });

  // 5. Méthodes utilitaires pour les tests
  return {
    async reset() {
      const tables = await prisma.$queryRaw<{ tablename: string }[]>`
        SELECT tablename 
        FROM pg_tables 
        WHERE schemaname = '${uniqueSchema}'
      `;
      
      await prisma.$transaction([
        ...tables.map(({ tablename }) => 
          prisma.$executeRawUnsafe(
            `TRUNCATE TABLE "${uniqueSchema}"."${tablename}" CASCADE`
          )
        ),
      ]);
    },
    
    async teardown() {
      await prisma.$executeRawUnsafe(`DROP SCHEMA IF EXISTS "${uniqueSchema}" CASCADE`);
      await prisma.$disconnect();
    }
  };
};

// 6. Configuration Jest
jest.setTimeout(30000);