import { PrismaClient } from "../src/generated/prisma/client.js"
import { PrismaPg } from "@prisma/adapter-pg"
import 'dotenv/config';

const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL
})

const prisma = new PrismaClient({
    adapter
})

async function main() {

    await prisma.product.upsert({
        where: { id: 1 },
        update: {},
        create: {
            name: 'Wireless Headphones',
            category: 'electronics',
            stock: 43,
            price: 29
        },
    });
    await prisma.product.upsert({
        where: { id: 2 },
        update: {},
        create: {
            name: 'USB Cable',
            category: 'electronics',
            stock: 71,
            price: 8
        },
    });
    await prisma.product.upsert({
        where: { id: 3 },
        update: {},
        create: {
            name: 'RGB Keyboard',
            category: 'electronics',
            stock: 33,
            price: 40
        }
    });
    await prisma.product.upsert({
        where: { id: 4 },
        update: {},
        create: {
            name: 'Modern Wood Vase',
            category: 'home',
            stock: 12,
            price: 77
        }
    });
    await prisma.product.upsert({
        where: { id: 5 },
        update: {},
        create: {
            name: 'Oversize T-Shirt',
            category: 'fashion',
            stock: 122,
            price: 20
        }
    });

    await prisma.user.upsert({
        where: { id: 1 },
        update: {},
        create: {
            name: 'john',
            email: 'john@gmail.com',
            password: 'john123',
            createdAt: new Date("2026-01-15T10:30:00Z")
        }
    });
    await prisma.user.upsert({
        where: { id: 2 },
        update: {},
        create: {
            name: 'david',
            email: 'david@gmail.com',
            password: 'david123',
            createdAt: new Date("2026-03-22T14:15:00Z")
        }
    });
    await prisma.user.upsert({
        where: { id: 3 },
        update: {},
        create: {
            name: 'hamza',
            email: 'hamza@gmail.com',
            password: 'hamza123',
            createdAt: new Date("2026-07-10T09:00:00Z")
        }
    });
    await prisma.user.upsert({
        where: { id: 4 },
        update: {},
        create: {
            name: 'jeff',
            email: 'jeff@gmail.com',
            password: 'jeff1234',
            isadmin: true
        }
    });

    console.log(`✅ Seeded: 5 Products, 4 Users`);
    console.log('✅ Products linked to each category.');
}

main()
    .catch((e) => { console.error(e); process.exit(1); })
    .finally(async () => { await prisma.$disconnect(); });

