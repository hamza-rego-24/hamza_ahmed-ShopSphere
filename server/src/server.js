import connectDB from './db/mongoose.js';

const port = 3000;

// Connect to MongoDB
connectDB();

import express from 'express';
import session from 'express-session';
import path from 'path';
import { fileURLToPath } from 'url';
import Route from './routes/route.js';
import cors from 'cors';
import logger from './middleware/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(cors({
  origin: "http://localhost:5173",
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  credentials: true
}));

app.use(express.json());

app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.use(session({
    secret: "ewqryopafudasf;lj123-3@r42521345.56+768sdfa_+:?re!2#@",
    resave: false,
    saveUninitialized: false,
    cookie: { 
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        maxAge: 1000 * 60 * 60 * 24
    }
}));

// Logger middleware (logs POST, PATCH, PUT, DELETE actions)
app.use('/api', logger);
app.use('/api', Route);

app.listen(port, () => {
    console.log(`server is running on port: ${port}`);
})



