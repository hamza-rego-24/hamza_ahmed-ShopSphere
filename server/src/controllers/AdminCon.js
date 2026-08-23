import { PrismaClient } from "../generated/prisma/client.js"
import { PrismaPg } from "@prisma/adapter-pg"

const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL
})

const prisma = new PrismaClient({
    adapter
})

export async function createProduct(req, res) {
    try {
        let isAdmin = req.session.isAdmin;
        if (!isAdmin) {
            return res.status(403).json({ 'msg': 'Not authorized' });
        }

        const { name, stock, subtitle, description, price, category } = req.body;

        // Validate required fields
        if (!name || !name.trim()) {
            return res.status(400).json({ 'msg': 'Product name is required' });
        }
        if (!price || isNaN(Number(price)) || Number(price) <= 0) {
            return res.status(400).json({ 'msg': 'A valid price greater than 0 is required' });
        }
        if (stock === undefined || stock === null || isNaN(Number(stock)) || Number(stock) < 0) {
            return res.status(400).json({ 'msg': 'A valid stock quantity is required' });
        }
        if (!category || !['fashion', 'electronics', 'home'].includes(category)) {
            return res.status(400).json({ 'msg': 'Category must be one of: fashion, electronics, home' });
        }
        if (!description || !description.trim()) {
            return res.status(400).json({ 'msg': 'Description is required' });
        }

        // Create the product
        const product = await prisma.product.create({
            data: {
                name: name.trim(),
                subtitle: subtitle?.trim() || "",
                description: description.trim(),
                price: parseFloat(price),
                stock: parseInt(stock, 10),
                category: category,
            },
        });

        // If an image file was uploaded via multer, create an Image record
        if (req.file) {
            await prisma.image.create({
                data: {
                    filename: req.file.filename,
                    originalname: req.file.originalname,
                    mimetype: req.file.mimetype,
                    size: req.file.size,
                    path: req.file.path,
                    productId: product.id,
                },
            });
        }

        return res.status(201).json({ 'msg': 'Product added successfully', product });
    } catch (error) {
        console.error('[createProduct] error:', error);
        return res.status(500).json({ 'msg': 'Internal server error', error: String(error) });
    }
}

export async function getClientsNum(req, res) {
    try {
        let isAdmin = req.session.isAdmin;
        if (isAdmin) {
            let count = await prisma.user.count({ where: { isadmin: false } });
            return res.status(200).json({ 'count': count ?? 0, 'msg': 'clients count found' })
        } else {
            return res.status(403).json({ 'msg': 'not authorized' })
        }
    } catch (error) {
        return res.status(500).json({ 'msg': 'internal server error', 'error': error })
    }
}

export async function getProductsNum(req, res) {
    try {
        let isAdmin = req.session.isAdmin;
        if (isAdmin) {
            let count = await prisma.product.count();
            return res.status(200).json({ 'count': count ?? 0, 'msg': 'products count found' })
        } else {
            return res.status(403).json({ 'msg': 'not authorized' })
        }
    } catch (error) {
        return res.status(500).json({ 'msg': 'internal server error', 'error': error })
    }
}

export async function getOrdersNum(req, res) {
    try {
        let isAdmin = req.session.isAdmin;
        if (isAdmin) {
            let count = await prisma.order.count();
            return res.status(200).json({ 'count': count ?? 0, 'msg': 'orders count found' })
        } else {
            return res.status(403).json({ 'msg': 'not authorized' })
        }
    } catch (error) {
        return res.status(500).json({ 'msg': 'internal server error', 'error': error })
    }
}

export async function getClientsAll(req, res) {
    try {
        let isAdmin = req.session.isAdmin;
        if (isAdmin) {
            let { page, limit } = req.query;
            page = parseInt(page, 10);
            limit = parseInt(limit, 10);

            const totalCount = await prisma.user.count({});

            const users = await prisma.user.findMany({
                select: {
                    id: true,
                    name: true,
                    email: true,
                    createdAt: true,
                },
                skip: (page - 1) * limit,
                take: limit,
            });

            if (!users || users.length === 0) {
                return res.status(200).json({
                    "users": [],
                    "meta": {
                        totalCount: totalCount,
                        totalPages: Math.ceil(totalCount / limit),
                        currentPage: page,
                        hasNextPage: page * limit < totalCount,
                        hasPrevPage: page > 1,
                    },
                });
            }

            const dataArr = users.map((user) => {
                const isoString = user.createdAt;
                const date = new Date(isoString);
                const formatted = date.toLocaleDateString("en-GB");

                return {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    createdAt: formatted,
                };
            });

            return res.status(200).json({
                "users": dataArr,
                "meta": {
                    totalCount: totalCount,
                    totalPages: Math.ceil(totalCount / limit),
                    currentPage: page,
                    hasNextPage: page * limit < totalCount,
                    hasPrevPage: page > 1,
                },
            });
        } else {
            return res.status(403).json({ "msg": "not Authorized" })
        }
    } catch (error) {
        return res.status(500).json({ "msg": "something went wrong!", "error": error });
    }
}

export async function getProductsAll(req, res) {
    try {
        let isAdmin = req.session.isAdmin;
        if (isAdmin) {
            let products = await prisma.product.findMany({
                select: {
                    id: true,
                    name: true,
                    price: true,
                    stock: true,
                    category: true,
                    image: {
                        select: {
                            filename: true,
                            path: true,
                        },
                    },
                }
            });
            return res.status(200).json({ 'products': products ?? [], 'msg': 'products found' })
        } else {
            return res.status(403).json({ 'msg': 'not authorized' })
        }
    } catch (error) {
        return res.status(500).json({ 'msg': 'internal server error', 'error': error })
    }
}

export async function getOrdersAll(req, res) {
    try {
        let isAdmin = req.session.isAdmin;
        if (isAdmin) {
            let { page, limit } = req.query;
            let id = req.session.userId;
            page = parseInt(page, 10);
            limit = parseInt(limit, 10);

            const totalCount = await prisma.order.count({});

            const orders = await prisma.order.findMany({
                select: {
                    id: true,
                    total: true,
                    createdAt: true,
                    user: {
                        select: {
                            name: true
                        }
                    }
                },
                skip: (page - 1) * limit,
                take: limit,
            });

            const dataArr = orders.map((order) => {

                const isoString = order.createdAt;
                const date = new Date(isoString);

                const formatted = date.toLocaleDateString("en-GB");

                return {
                    id: order.id,
                    total: order.total,
                    userName: order.user.name,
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
        } else {
            return res.status(403).json({ "msg": "not Authorized" })
        }
    } catch (error) {
        return res.status(500).json({ "msg": "something went wrong!", "error": error });
    }
}

export async function deleteClients(req, res) {
    try {
        let isAdmin = req.session.isAdmin;
        if (isAdmin) {
            let { id: userId } = req.params;
            userId = parseInt(userId);
            await prisma.user.delete({
                where: { id: userId }
            });

            return res.status(200).json({
                'msg': 'user deleted successfully'
            });
        }
    } catch (error) {
        if (error.code === 'P2025') {
            res.status(404).json({ msg: 'User not found' });
        } else {
            res.status(500).json({ msg: 'Something went wrong', error });
        }
    }
}

export async function deleteProducts(req, res) {
    try {
        let isAdmin = req.session.isAdmin;
        if (isAdmin) {
            let { id: productId } = req.params;
            productId = parseInt(productId)
            await prisma.product.delete({
                where: { id: productId }
            });

            return res.status(200).json({
                'msg': 'product deleted successfully'
            });
        }
    } catch (error) {
        if (error.code === 'P2025') {
            res.status(404).json({ msg: 'Product not found' });
        } else {
            res.status(500).json({ msg: 'Something went wrong', error });
        }
    }
}

export async function deleteOrders(req, res) {
    try {
        let isAdmin = req.session.isAdmin;
        if (isAdmin) {
            let { id: orderId } = req.params;
            orderId = parseInt(orderId);
            await prisma.order.delete({
                where: { id: orderId }
            });
            return res.status(200).json({
                'msg': 'order deleted successfully'
            });
        } else {
            return res.status(403).json({ "msg": "not Authorized" })
        }
    } catch (error) {
        if (error.code === 'P2025') {
            res.status(404).json({ msg: 'Order not found' });
        } else {
            res.status(500).json({ msg: 'Something went wrong', error });
        }
    }
}

