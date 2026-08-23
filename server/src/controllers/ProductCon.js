import { PrismaClient } from "../generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
    adapter,
});

export async function getProducts(req, res) {
    try {
        let { categories, searchTerm, sortBy, sortOrder, page, limit = 6 } = req.query;

        // Express query params can come in as undefined, string, or array.
        // Normalize categories into string[].
        let categoriesArr = [];
        if (categories) {
            categoriesArr = categories
                .split(',')
                .map((item) => item.trim())
                .filter(Boolean);
        }

        const normalizedSortOrder =
            sortOrder === 'desc' || sortOrder === 'DESC' ? 'desc' : 'asc';

        // Only allow known sortable fields.
        const allowedSortFields = new Set(['price', 'name', 'stock', 'category', 'id']);
        const normalizedSortBy =
            typeof sortBy === 'string' && allowedSortFields.has(sortBy) ? sortBy : undefined;

        page = parseInt(page, 10);
        limit = parseInt(limit, 10);

        // Count total products
        const totalCount = await prisma.product.count({
            where: {
                ...(searchTerm ? { name: { contains: searchTerm.trim() } } : {}),
                ...(categoriesArr.length > 0 ? { category: { in: categoriesArr } } : {}),
            },
        });

        // Fetch paginated products
        const products = await prisma.product.findMany({
            where: {
                ...(searchTerm ? { name: { contains: searchTerm.trim() } } : {}),
                ...(categoriesArr.length > 0 ? { category: { in: categoriesArr } } : {}),
            },
            ...(sortBy ? { orderBy: { [sortBy]: sortOrder?.toLowerCase() === "desc" ? "desc" : "asc" } } : {}),
            include: {
                image: true,
            },
            skip: (page - 1) * limit,
            take: limit,
        });
        if (!products) {
            res.status(404).json({ msg: 'not found' })
        }
        res.status(200).json({
            products: products,
            meta: {
                totalCount: totalCount,
                totalPages: Math.ceil(totalCount / limit),
                currentPage: page,
                hasNextPage: page * limit < totalCount,
                hasPrevPage: page > 1,
            },
        });
    } catch (error) {
        console.error('[getProducts] error:', error);
        res.status(500).json({ msg: 'Internal server error', error: String(error) });
    }
}

export async function getProduct(req, res) {
    try {
        let { id } = req.query;
        id = parseInt(id);
        const product = await prisma.product.findUnique({
            where: {
                id: id
            },
            include: {
                image: true,
            },
        });
        if (!product) {
            return res.status(404).json({ msg: 'not found' })
        } else {
            return res.status(200).json({
                product: product
            });
        }

    } catch (error) {
        console.error('[getProduct] error:', error);
        return res.status(500).json({ msg: 'Internal server error', error: String(error) });
    }
}

export async function getRelatedProducts(req, res) {
    try {
        let { category, id } = req.query;
        id = parseInt(id);
        console.log(category);
        const products = await prisma.product.findMany({
            where: {
                category: category,
                id: { not: id }
            },
            include: {
                image: true,
            },
            take: 4
        });
        if (!products || products.length === 0) {
            return res.status(404).json({ msg: 'No Related Products Found' })
        } else {
            return res.status(200).json({
                products: products
            });
        }
    } catch (error) {
        console.error('[getProduct] error:', error);
        return res.status(500).json({ msg: 'Internal server error', error: String(error) });
    }
}

