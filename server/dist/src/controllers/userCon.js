import { PrismaClient } from "../generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";
import 'dotenv/config';
const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL
});
const prisma = new PrismaClient({
    adapter
});
export const checkUser = async function (req, res) {
    try {
        const { email, password } = req.body;
        console.log("req.body:", req.body);
        console.log("email:", email, "password:", password);
        let result = await prisma.user.findUnique({
            select: {
                id: true,
                name: true,
                password: true
            },
            where: {
                email: email,
            }
        });
        console.log(result?.name);
        if (!result || result.password !== password) {
            res.status(401).json({ success: false, message: "Invalid email or password" });
        }
        else {
            const person = { "id": result?.id, "name": result?.name };
            req.session.name = person.name;
            req.session.userId = person.id;
            res.status(200).json({ "user": { "name": person.name, "userId": person.id } });
        }
    }
    catch (error) {
        res.status(500).json({ "msg": "something went wrong!", "error": error });
    }
};
export const searchUser = async function (req, res) {
    // if (!req.session.userId) {
    //     return res.status(401).json({ success: false });
    // }
    // const result = await pool.query('SELECT name, token FROM users WHERE id = $1', [id]);
    // const user = { "name": result.rows[0].name, "token": result.rows[0].token }
    // res.status(200).json({ success: true, user });
    const id = req.session.userId;
    if (!id) {
        return res.status(401).json({ "success": false, "msg": "Not authorized" });
    }
    try {
        let result = await prisma.user.findUnique({
            select: {
                name: true,
                id: true
            },
            where: {
                id: id
            }
        });
        if (!result?.id) {
            return res.status(401).json({ "success": false, "msg": "Not authorized" });
        }
        else {
            const person = { "name": result?.name, "id": result?.id };
            res.status(200).json({ "user": { "name": person.name, "userId": person.id } });
        }
    }
    catch (error) {
        res.status(500).json({ "msg": "something went wrong!" });
    }
};
export const insertUser = async function (req, res) {
    try {
        let { name, email, password } = req.body;
        // const result = await pool.query('INSERT INTO players (name, email, password, age, random_token) VALUES ($1, $2, $3, $4, $5);',
        //     [name, email, password, age, token]
        // )
        const result = await prisma.user.create({
            data: {
                name: name,
                email: email,
                password: password,
            }
        });
        console.log("Query result:", result);
        res.status(201).json({ "msg": "user added successfully" });
    }
    catch (error) {
        res.status(500).json({ "msg": "something went wrong!" });
    }
};
