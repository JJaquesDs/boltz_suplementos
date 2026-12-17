// prisma/seed.ts
import 'dotenv/config';
import { hash } from 'bcrypt';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} não está definida no .env`);
  return value;
}

async function main() {
  const name = requireEnv('SUPERUSER_NAME');
  const email = requireEnv('SUPERUSER_EMAIL').trim().toLowerCase();
  const contato = requireEnv('SUPERUSER_CONTATO').trim().toLowerCase();
  const password = requireEnv('SUPERUSER_PASSWORD');

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: requireEnv('DATABASE_URL') }),
  });

  try {
    const existing = await prisma.user.findUnique({ where: { email } });

    if (existing) {
      if (existing.role !== 'SUPERUSER') {
        throw new Error(
          `O email ${email} já existe com outro role. Use outro email.`,
        );
      }
      console.log('SUPERUSER já existe, nada a fazer.');
      return;
    }

    await prisma.user.create({
      data: {
        name,
        email,
        contato,
        password: await hash(password, 10),
        role: 'SUPERUSER',
        isAtivo: true,
      },
    });
    console.log(`SUPERUSER criado: ${email}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
