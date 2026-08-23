import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./Auth";
import api from "./Axios";
import toast from "react-hot-toast";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";

async function resetPasswordApi({ oldPassword, newPassword }) {
    try {
        const res = await api.post("/reset-password", { oldPassword, newPassword }, { withCredentials: true });
        return res?.data?.msg;
    } catch (err) {
        const msg = err?.response?.data?.msg || err?.response?.data?.message;
        if (msg) throw new Error(msg);
        throw err;
    }
}

export default function UserProfile() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [showResetForm, setShowResetForm] = useState(false);
    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const { mutate: resetPassword, isPending: resetPending } = useMutation({
        mutationFn: (data) => resetPasswordApi(data),
        onSuccess: (msg) => {
            toast.success(msg);
            setShowResetForm(false);
            setOldPassword("");
            setNewPassword("");
            setConfirmPassword("");
        },
        onError: (err) => {
            toast.error(err.message || "Failed to reset password");
        }
    });

    const handleResetSubmit = (e) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }
        if (newPassword.length < 6) {
            toast.error("New password must be at least 6 characters");
            return;
        }
        resetPassword({ oldPassword: oldPassword || undefined, newPassword });
    };

    const handleLogout = async () => {
        await logout();
        navigate("/login", { replace: true });
    };

    const name = user?.name || "User";
    const email = user?.email || "No email available";
    const initial = name.charAt(0).toUpperCase();

    return (
        <div className="bg-background text-on-background min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-grow max-w-2xl mx-auto px-margin-mobile md:px-0 py-12 w-full">
                <div className="flex flex-col items-center gap-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
                    <div className="flex flex-col items-center text-center">
                        <div className="relative group mb-6">
                            <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-primary-container flex items-center justify-center border-4 border-white profile-card-shadow transition-transform group-hover:scale-105 duration-300">
                                <span className="text-on-primary-container font-display-lg text-[40px] md:text-[56px] font-extrabold">{initial}</span>
                            </div>
                            <button className="absolute bottom-0 right-0 bg-primary text-on-primary p-1.5 rounded-full shadow-lg hover:bg-on-primary-fixed-variant transition-colors">
                                <span className="material-symbols-outlined text-[18px]">edit</span>
                            </button>
                        </div>
                        <h1 className="font-display-lg text-[32px] md:text-display-lg text-on-surface mb-2">{name}</h1>
                        <div className="mt-4 flex gap-2">
                            <span className="px-4 py-1 rounded-full bg-primary-container text-on-primary-fixed-variant font-label-sm text-label-sm">Verified Profile</span>
                        </div>
                    </div>
                    <div className="w-full flex flex-col gap-8">
                        <section className="bg-surface-container-lowest p-8 rounded-[24px] profile-card-shadow transition-all hover:translate-x-1 duration-300">
                            <div className="flex items-center justify-between mb-8">
                                <h2 className="font-headline-md text-headline-md flex items-center gap-3">
                                    <span className="material-symbols-outlined text-primary">contact_page</span>
                                    Personal Information
                                </h2>
                            </div>
                            <div className="space-y-6">
                                <div className="space-y-1">
                                    <label className="font-label-sm text-[12px] text-secondary uppercase tracking-widest">Full Name</label>
                                    <p className="font-body-lg text-on-surface border-b border-outline-variant pb-2">{name}</p>
                                </div>
                                <div className="space-y-1">
                                    <label className="font-label-sm text-[12px] text-secondary uppercase tracking-widest">Email Address</label>
                                    <p className="font-body-lg text-on-surface border-b border-outline-variant pb-2">{email}</p>
                                </div>
                            </div>
                        </section>
                        <section className="bg-surface-container-lowest p-8 rounded-[24px] profile-card-shadow transition-all hover:translate-x-1 duration-300">
                            <h2 className="font-headline-md text-headline-md flex items-center gap-3 mb-4">
                                <span className="material-symbols-outlined text-primary">security</span>
                                Security
                            </h2>
                            <p className="text-secondary font-body-md mb-8">Keep your account secure by regularly updating your password and monitoring login activity.</p>
                            {!showResetForm ? (
                                <button
                                    onClick={() => setShowResetForm(true)}
                                    className="w-full bg-primary-container text-on-primary-fixed-variant font-bold py-4 rounded-xl hover:bg-primary transition-all hover:text-on-primary flex items-center justify-center gap-2 group"
                                >
                                    <span>Reset Password</span>
                                    <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">lock_reset</span>
                                </button>
                            ) : (
                                <form onSubmit={handleResetSubmit} className="space-y-5">
                                    <div className="space-y-1">
                                        <label className="font-label-sm text-[12px] text-secondary uppercase tracking-widest">Old Password (optional)</label>
                                        <input
                                            type="password"
                                            value={oldPassword}
                                            onChange={(e) => setOldPassword(e.target.value)}
                                            placeholder="Leave blank to skip verification"
                                            className="w-full bg-surface text-on-surface border border-outline-variant rounded-lg p-3 font-body-md text-body-md focus:ring-2 focus:ring-primary focus:border-transparent"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="font-label-sm text-[12px] text-secondary uppercase tracking-widest">New Password</label>
                                        <input
                                            type="password"
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                            placeholder="At least 6 characters"
                                            className="w-full bg-surface text-on-surface border border-outline-variant rounded-lg p-3 font-body-md text-body-md focus:ring-2 focus:ring-primary focus:border-transparent"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="font-label-sm text-[12px] text-secondary uppercase tracking-widest">Confirm New Password</label>
                                        <input
                                            type="password"
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            placeholder="Re-enter new password"
                                            className="w-full bg-surface text-on-surface border border-outline-variant rounded-lg p-3 font-body-md text-body-md focus:ring-2 focus:ring-primary focus:border-transparent"
                                            required
                                        />
                                    </div>
                                    <div className="flex gap-3">
                                        <button
                                            type="submit"
                                            disabled={resetPending}
                                            className="flex-1 bg-primary text-on-primary font-bold py-3 rounded-xl hover:brightness-95 transition-all disabled:opacity-50"
                                        >
                                            {resetPending ? "Resetting..." : "Update Password"}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowResetForm(false);
                                                setOldPassword("");
                                                setNewPassword("");
                                                setConfirmPassword("");
                                            }}
                                            className="px-6 py-3 bg-surface-container-highest text-on-surface font-bold rounded-xl hover:brightness-95 transition-all"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            )}
                        </section>
                        <div className="pt-4 flex flex-col items-center gap-4">
                            <button
                                onClick={handleLogout}
                                className="group flex items-center gap-3 text-error font-headline-md hover:scale-105 active:scale-95 transition-all cursor-pointer"
                            >
                                <span className="material-symbols-outlined text-[32px]">logout</span>
                                <span>Log Out</span>
                            </button>
                            <p className="text-secondary font-label-sm text-label-sm">Securely sign out of your Luggie account on this device.</p>
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}

