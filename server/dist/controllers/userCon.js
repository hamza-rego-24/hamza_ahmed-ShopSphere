import pool from '../db/conn.js';
import crypto from 'crypto';
export const checkUser = async function (req, res) {
    try {
        const { email, password } = req.body;
        let result = await pool.query(`SELECT id, name, team, random_token FROM players WHERE email = $1 AND password = $2;`, [email, password]);
        if (!result.rows[0]) {
            result = await pool.query(`SELECT id, name, team, random_token FROM managers WHERE email = $1 AND password = $2;`, [email, password]);
            if (result.rows[0]) {
                const person = { "id": result.rows[0].id, "name": result.rows[0].name, "team": result.rows[0].team, "token": result.rows[0].random_token };
                req.session.name = person.name;
                req.session.userId = person.id;
                req.session.team = person.team;
                req.session.manager = true;
                if (person?.token) {
                    req.session.token = person.token;
                }
                res.status(200).json({ "user": { "name": person.name, "token": person.token } });
            }
            else {
                return res.status(401).json({ success: false, message: "Invalid email or password" });
            }
        }
        else {
            const person = { "id": result.rows[0].id, "name": result.rows[0].name, "team": result.rows[0].team, "token": result.rows[0].random_token };
            req.session.name = person.name;
            req.session.userId = person.id;
            req.session.team = person.team;
            req.session.manager = false;
            if (person?.token) {
                req.session.token = person.token;
            }
            res.status(200).json({ "user": { "name": person.name, "token": person.token } });
        }
    }
    catch (error) {
        res.status(500).json({ message: "something went wrong!" });
    }
};
export const searchUser = async function (req, res) {
    // if (!req.session.userId) {
    //     return res.status(401).json({ success: false });
    // }
    const id = req.session.userId;
    // const result = await pool.query('SELECT name, token FROM users WHERE id = $1', [id]);
    // const user = { "name": result.rows[0].name, "token": result.rows[0].token }
    // res.status(200).json({ success: true, user });
    try {
        let result = await pool.query(`SELECT name, random_token FROM players WHERE id = $1;`, [id]);
        if (!result.rows[0]) {
            let result = await pool.query(`SELECT name, random_token FROM managers WHERE id = $1;`, [id]);
            if (result.rows[0]) {
                const person = { "name": result.rows[0].name, "token": result.rows[0].random_token };
                res.status(200).json({ "user": { "name": person.name, "token": person.token } });
            }
            else {
                return res.status(401).json({ success: false, message: "Invalid email or password" });
            }
        }
        else {
            const person = { "name": result.rows[0].name, "token": result.rows[0].random_token };
            res.status(200).json({ "user": { "name": person.name, "token": person.token } });
        }
    }
    catch (error) {
        res.status(500).json({ message: "something went wrong!" });
    }
};
export const insertPlayer = async function (req, res) {
    try {
        let { Name, email, password, Age } = req.body;
        let token = crypto.randomBytes(32).toString('base64url');
        const result = await pool.query('INSERT INTO players (name, email, password, age, random_token) VALUES ($1, $2, $3, $4, $5);', [Name, email, password, Age, token]);
        console.log("Query result:", result.rows);
        res.status(200).json({ "msg": "player added successfully" });
    }
    catch (error) {
        res.status(500).json({ "msg": "something went wrong!" });
    }
};
export const insertManager = async function (req, res) {
    try {
        let { Name, email, password, Age } = req.body;
        let token = crypto.randomBytes(32).toString('base64url');
        const result = await pool.query('INSERT INTO Manager (name, email, password, age, random_token) VALUES ($1, $2, $3, $4, $5);', [Name, email, password, Age, token]);
        console.log("Query result:", result.rows);
        res.status(200).json({ "msg": "Manager added succesfully." });
    }
    catch (error) {
        res.status(500).json({ "msg": "something went wrong!" });
    }
};
//# sourceMappingURL=userCon.js.map