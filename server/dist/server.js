import express from 'express';
import session from 'express-session';
import path from 'path';
import { fileURLToPath } from 'url';
import userRoute from './routes/route.js';
import cors from 'cors';
const app = express();
const port = 3000;
// Recreate __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(session({
    secret: "ewqryopafudasf;lj123-3@r42521345.56+768sdfa_+:?re!2#@",
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true, // 1. Prevents XSS script access
        secure: false, // 2. Requires HTTPS in production
        sameSite: 'lax', // 3. Protects against CSRF attacks
        maxAge: 1000 * 60 * 60 * 24 // 4. Sets expiration (e.g., 24 hours)
    }
}));
app.use(cors({
    origin: "http://localhost:5173", // frontend URL
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
}));
app.listen(port, () => {
    console.log(`server is running on port: ${port}.`);
});
app.use(express.json());
app.use('/api', userRoute);
// app.use(express.static(path.join(__dirname, "../public")));
// app.get('/*', (req:any, res:any) => {
//     res.sendFile(
//     path.join(process.cwd(), "../client/src/index.html")
//   );
// })
//# sourceMappingURL=server.js.map