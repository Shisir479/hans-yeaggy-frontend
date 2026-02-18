"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useResetPasswordWithOtpMutation } from "@/lib/redux/api/authApi";
import Link from "next/link";
import { toast } from "react-hot-toast";
import { Loader2, Eye, EyeOff, ArrowLeft } from "lucide-react";

function ResetPasswordContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const email = searchParams?.get("email") || "";

    const [resetPassword, { isLoading }] = useResetPasswordWithOtpMutation();
    const [formData, setFormData] = useState({
        otp: "",
        newPassword: "",
        confirmPassword: ""
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleVerifyAndReset = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.otp || !formData.newPassword || !formData.confirmPassword) {
            toast.error("Please fill in all fields");
            return;
        }
        if (formData.newPassword !== formData.confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }
        if (formData.otp.length !== 6) {
            toast.error("OTP must be 6 digits");
            return;
        }

        try {
            await resetPassword({
                email,
                otp: formData.otp,
                newPassword: formData.newPassword
            }).unwrap();

            toast.success("Password reset successful! Please login.");
            router.push("/login");
        } catch (error: any) {
            toast.error(error?.data?.message || "Failed to reset password. Invalid OTP.");
        }
    };

    return (
        <div className="max-w-md w-full bg-white dark:bg-black border border-zinc-200 dark:border-zinc-800 p-8 shadow-sm">
            <div className="mb-8">
                <Link href="/forgot-password" className="inline-flex items-center text-xs text-zinc-500 hover:text-black dark:hover:text-white transition-colors mb-6">
                    <ArrowLeft className="w-4 h-4 mr-1" />
                    Back
                </Link>
                <h1 className="text-3xl font-serif mb-2">Create New Password</h1>
                <p className="text-sm text-zinc-500">
                    Enter the code sent to <strong>{email}</strong> and your new password.
                </p>
            </div>

            <form onSubmit={handleVerifyAndReset} className="space-y-6">
                <div>
                    <label className="block text-xs font-bold uppercase tracking-widest mb-2 text-zinc-500">OTP Code</label>
                    <input
                        type="text"
                        name="otp"
                        value={formData.otp}
                        onChange={(e) => setFormData({ ...formData, otp: e.target.value.replace(/\D/g, '').slice(0, 6) })}
                        className="w-full bg-transparent border-b border-zinc-300 dark:border-zinc-700 py-2 text-center text-2xl tracking-[0.5em] font-mono focus:outline-none focus:border-black dark:focus:border-white transition-colors placeholder:text-zinc-200"
                        placeholder="000000"
                    />
                </div>

                <div>
                    <label className="block text-xs font-bold uppercase tracking-widest mb-2 text-zinc-500">New Password</label>
                    <div className="relative">
                        <input
                            type={showPassword ? "text" : "password"}
                            name="newPassword"
                            value={formData.newPassword}
                            onChange={handleChange}
                            className="w-full bg-transparent border-b border-zinc-300 dark:border-zinc-700 py-2 pr-10 focus:outline-none focus:border-black dark:focus:border-white transition-colors placeholder:text-zinc-300"
                            placeholder="••••••••"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-black dark:hover:text-white transition-colors"
                        >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-bold uppercase tracking-widest mb-2 text-zinc-500">Confirm Password</label>
                    <div className="relative">
                        <input
                            type={showConfirmPassword ? "text" : "password"}
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            className="w-full bg-transparent border-b border-zinc-300 dark:border-zinc-700 py-2 pr-10 focus:outline-none focus:border-black dark:focus:border-white transition-colors placeholder:text-zinc-300"
                            placeholder="••••••••"
                        />
                        <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-black dark:hover:text-white transition-colors"
                        >
                            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-black dark:bg-white text-white dark:text-black py-4 text-xs font-bold uppercase tracking-[0.2em] hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Reset Password"}
                </button>
            </form>
        </div>
    );
}

export default function ResetPasswordOtpPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 px-4 py-24">
            <Suspense fallback={<div>Loading...</div>}>
                <ResetPasswordContent />
            </Suspense>
        </div>
    );
}
