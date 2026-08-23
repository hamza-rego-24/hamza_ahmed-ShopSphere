import { PrismaClient } from "../generated/prisma/client.js"
import { PrismaPg } from "@prisma/adapter-pg"
import 'dotenv/config';
import { sendWelcomeEmail } from '../utils/welcomeEmail.js';

const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL
})

const prisma = new PrismaClient({
    adapter
})

export const checkUser = async function (req, res) {
    try {
        const { email, password } = req.body;
        console.log("req.body:", req.body);
        console.log("email:", email, "password:", password);
        let result = await prisma.user.findUnique({
            select: {
                id: true,
                name: true,
                password: true,
                isadmin: true
            },
            where: {
                email: email,
            }
        })
        console.log(result?.name);
        if (!result || result.password !== password) {
            res.status(401).json({ success: false, message: "Invalid email or password" });
        } else {
            const person = { "id": result?.id, "name": result?.name, "isAdmin": result?.isadmin };
            req.session.name = person.name;
            req.session.userId = person.id;
            req.session.isAdmin = person.isAdmin;
            res.status(200).json({ "user": { "name": person.name, "userId": person.id, "isAdmin": person.isAdmin } })
        }
    } catch (error) {
        res.status(500).json({ "msg": "something went wrong!", "error": error });
    }
}

export const logoutUser = async function (req, res) {
    try {
        if (!req.session) {
            return res.status(200).json({ "msg": "Already logged out" });
        }
        req.session.destroy((err) => {
            if (err) {
                return res.status(500).json({ "msg": "Logout failed" });
            }
            res.clearCookie('connect.sid');
            return res.status(200).json({ "msg": "Logged out successfully" });
        });
    } catch (error) {
        return res.status(500).json({ "msg": "something went wrong!" });
    }
}

export const resetPassword = async function (req, res) {
    try {
        const id = req.session.userId;
        if (!id) {
            return res.status(401).json({ "success": false, "msg": "Not authorized" });
        }
        const { oldPassword, newPassword } = req.body;
        if (!newPassword || newPassword.length < 6) {
            return res.status(400).json({ "msg": "New password must be at least 6 characters" });
        }

        if (oldPassword) {
            const user = await prisma.user.findUnique({
                where: { id },
                select: { password: true }
            });
            if (!user || user.password !== oldPassword) {
                return res.status(400).json({ "msg": "Old password is incorrect" });
            }
        }

        await prisma.user.update({
            where: { id },
            data: { password: newPassword }
        });

        return res.status(200).json({ "msg": "Password reset successfully" });
    } catch (error) {
        return res.status(500).json({ "msg": "something went wrong!" });
    }
}

export const searchUser = async function (req, res) {
    const id = req.session.userId;
    if (!id) {
        return res.status(401).json({ "success": false, "msg": "Not authorized" });
    }
    try {
        let result = await prisma.user.findUnique({
            select: {
                name: true,
                id: true,
                isadmin: true,
                email: true
            },
            where: {
                id: id
            }
        })
        if (!result?.id) {
            return res.status(401).json({ "success": false, "msg": "Not authorized" });
        } else {
            const person = { "name": result?.name, "id": result?.id, "isAdmin": result?.isadmin, "email": result?.email };
            res.status(200).json({ "user": { "name": person.name, "userId": person.id, "isAdmin": person.isAdmin, "email": person.email } })
        }
    } catch (error) {
        res.status(500).json({ "msg": "something went wrong!" });
    }
}

export const insertUser = async function (req, res) {
    try {
        let { name, email, password } = req.body;
        const result = await prisma.user.create({
            data: {
                name: name,
                email: email,
                password: password,
            }
        })
        console.log("Query result:", result);

        // Send welcome email in the background (non-blocking)
        sendWelcomeEmail(email, name);

        res.status(201).json({ "msg": "user added successfully" });
    } catch (error) {
        res.status(500).json({ "msg": "something went wrong!" });
    }
}

