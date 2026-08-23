// import path from 'path';
// import { fileURLToPath } from 'url';
export {};
// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);
// export const checkSession = function (req: any, res: any): void {
//     if (!req.session.userId) {
//         res.redirect('/login');
//     } else {
//         return res.redirect('/dashboard')
//     }
// }
// export const serveLogin = function (req: any, res: any): void {
//     req.session.regenerate((err: any) => {
//         if (err) {
//             return res.status(500).json({ error: "Failed to regenerate session" });
//         }
//         // At this point, you have a fresh empty session with the same connection
//     });
//     res.sendFile(path.join(__dirname, '../../public/sign-in.html'));
// }
// export const serveSignUp = function (req: any, res: any): void {
//     req.session.regenerate((err: any) => {
//         if (err) {
//             return res.status(500).json({ error: "Failed to regenerate session" });
//         }
//         // At this point, you have a fresh empty session with the same connection
//     });
//     res.sendFile(path.join(__dirname, '../../public/sign-up.html'));
// }
// export const serveDashboard = function (req: any, res: any): void {
//     res.sendFile(path.join(__dirname, '../../public/index.html'));
// }
//# sourceMappingURL=redirectionCon.js.map