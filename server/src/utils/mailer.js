import 'dotenv/config';
import nodemailer from 'nodemailer';

// Create and export a reusable transporter
const transporter = nodemailer.createTransport({
  host:   process.env.SMTP_HOST,    // e.g. 'smtp.gmail.com'
  port:   Number(process.env.SMTP_PORT) || 587, // e.g. 587
  secure: false,                    // true for port 465, false for 587
  auth: {
    user: process.env.SMTP_USER,    // your email address
    pass: process.env.SMTP_PASS,    // your email password or app password
  },
});

export default transporter;

