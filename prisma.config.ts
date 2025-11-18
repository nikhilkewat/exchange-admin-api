// prisma.config.ts
import { defineConfig } from '@prisma/config';
import { join } from 'path';
import * as dotenv from 'dotenv';

dotenv.config();

export const orderConfig = defineConfig({
  schema: join(process.cwd(), 'prisma', 'orders', 'schema.prisma'),
});

export const exchangeConfig = defineConfig({
   schema: './prisma/schema.prisma', // your schema path
});

export default exchangeConfig;

// export default defineConfig({
//     schema: './prisma/schema.prisma', // your schema path
// });
