import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { UsersService } from './users/users.service';
import * as bcrypt from 'bcryptjs';
import { v4 as uuid } from 'uuid';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const users = app.get(UsersService);
  const adminEmail = 'admin@example.com';
  const exists = await users.findByEmail(adminEmail);
  if (!exists) {
    await users.create({ id: uuid(), email: adminEmail, password: await bcrypt.hash('admin123', 10), role: 'admin' } as any);
    console.log('Seeded admin user');
  } else console.log('Admin exists');
  await app.close();
}
bootstrap();
