import { Pool } from 'pg';
const pool = new Pool({
    user: "postgres",
    host: "localhost",
    database: "handball",
    password: "Sayhamza#3",
    port: 5432,
});
export default pool;
//# sourceMappingURL=conn.js.map