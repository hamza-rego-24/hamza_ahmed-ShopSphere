import { PrismaClient } from "../src/generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";
import 'dotenv/config';
const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL
});
const prisma = new PrismaClient({
    adapter
});
async function main() {
    await prisma.product.create({
        data: {
            name: 'Wireless Headphones',
            category: 'electronics',
            stock: 43,
            price: 29
        },
    });
    await prisma.product.create({
        data: {
            name: 'USB Cable',
            category: 'electronics',
            stock: 71,
            price: 8
        },
    });
    await prisma.product.create({
        data: {
            name: 'RGB Keyboard',
            category: 'electronics',
            stock: 33,
            price: 40
        }
    });
    await prisma.product.create({
        data: {
            name: 'Modern Wood Vase',
            category: 'home',
            stock: 12,
            price: 77
        }
    });
    await prisma.product.create({
        data: {
            name: 'Oversize T-Shirt',
            category: 'fashion',
            stock: 122,
            price: 20
        }
    });
    await prisma.user.create({
        data: {
            name: 'john',
            email: 'john@gmail.com',
            password: 'john123'
        }
    });
    await prisma.user.create({
        data: {
            name: 'david',
            email: 'david@gmail.com',
            password: 'david123'
        }
    });
    await prisma.user.create({
        data: {
            name: 'hamza',
            email: 'hamza@gmail.com',
            password: 'hamza123'
        }
    });
    console.log(`✅ Seeded: 5 Products, 3 Users`);
    console.log('✅ Products linked to each category.');
}
main()
    .catch((e) => { console.error(e); process.exit(1); })
    .finally(async () => { await prisma.$disconnect(); });
