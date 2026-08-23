import { PrismaClient } from "../generated/prisma/client.js"
import { PrismaPg } from "@prisma/adapter-pg"

const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL
})

const prisma = new PrismaClient({
    adapter
})

export async function getOrders(req, res) {
    try {
        let { page, limit } = req.query;
        let id = req.session.userId;
        page = parseInt(page, 10);
        limit = parseInt(limit, 10);

        const totalCount = await prisma.order.count({
            where: {
                userId: id,
            },
        });

        const orders = await prisma.order.findMany({
            where: { userId: id },
            select: {
                id: true,
                total: true,
                createdAt: true
            },
            skip: (page - 1) * limit,
            take: limit,
        });

        if (!orders[0]?.id) {
            return res.status(404).json({ "msg": "no orders found" });
        }

        const orderIds = orders.map((o) => o.id);
        if (orderIds.length === 0) {
            return res.status(200).json({
                "orders": [],
                "meta": {
                    totalCount: totalCount,
                    totalPages: Math.ceil(totalCount / limit),
                    currentPage: page,
                    hasNextPage: page * limit < totalCount,
                    hasPrevPage: page > 1,
                },
            });
        }

        // One extra query to compute both:
        // - productsCount: distinct productIds in the order
        const orderItems = await prisma.orderItem.findMany({
            where: {
                orderId: {
                    in: orderIds,
                },
            },
            select: {
                orderId: true,
                productId: true,
            },
        });

        const productsCountMap = new Map();

        for (const item of orderItems) {
            // distinct products
            if (!productsCountMap.has(item.orderId)) {
                productsCountMap.set(item.orderId, new Set());
            }
            productsCountMap.get(item.orderId).add(item.productId);
        }

        const dataArr = orders.map((order) => {
            const productsSet = productsCountMap.get(order.id);
            const productsCount = productsSet ? productsSet.size : 0;

            const isoString = order.createdAt;
            const date = new Date(isoString);

            const formatted = date.toLocaleDateString("en-GB");

            return {
                id: order.id,
                total: order.total,
                productsCount,
                date: formatted
            };
        });

        return res.status(200).json({
            "orders": dataArr,
            "meta": {
                totalCount: totalCount,
                totalPages: Math.ceil(totalCount / limit),
                currentPage: page,
                hasNextPage: page * limit < totalCount,
                hasPrevPage: page > 1,
            },
        });
    } catch (error) {
        return res.status(500).json({ "msg": "something went wrong!", "error": error });
    }
}

