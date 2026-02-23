"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRegisterUserMutation } from "@/lib/redux/api/authApi";
import { useAppDispatch } from "@/lib/redux/hooks";
import { setUser } from "@/lib/redux/slices/authSlice";

import { Loader2, Eye, EyeOff } from "lucide-react";

export default function RegisterPage() {
    const router = useRouter();
    const dispatch = useAppDispatch();
    const [registerUser, { isLoading }] = useRegisterUserMutation();
    const [showPassword, setShowPassword] = useState(false);

    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
    });
    const [registerError, setRegisterError] = useState<string | null>(null);

    const getPasswordStrength = (pass: string) => {
        if (!pass) return null;

        let score = 0;
        const missing = [];

        if (pass.length >= 6) score += 1;
        else missing.push("6+ characters");

        if (/[0-9]/.test(pass)) score += 1;
        else missing.push("number");

        if (/[A-Z]/.test(pass)) score += 1;
        else missing.push("uppercase");

        if (/[^A-Za-z0-9]/.test(pass)) score += 1;
        else missing.push("special character");

        if (score <= 1 || pass.length < 6) {
            return { label: "Weak", color: "bg-red-500", width: "w-1/4", textClass: "text-red-500", missing };
        } else if (score <= 3) {
            return { label: "Medium", color: "bg-yellow-500", width: "w-2/4", textClass: "text-yellow-500", missing };
        } else {
            return { label: "Strong", color: "bg-green-500", width: "w-full", textClass: "text-green-500", missing };
        }
    };
    const strengthData = getPasswordStrength(formData.password);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.firstName || !formData.lastName || !formData.email || !formData.password) {
            setRegisterError("Please fill in all fields.");
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        if (!emailRegex.test(formData.email)) {
            setRegisterError("Please enter a valid email address.");
            return;
        }

        const emailLower = formData.email.toLowerCase();
        if (emailLower.endsWith('@gmail.co') || emailLower.endsWith('@yahoo.co') || emailLower.endsWith('@hotmail.co')) {
            setRegisterError("It looks like there's a typo in your email domain (e.g., .com). Please check and try again.");
            return;
        }

        if (formData.password.length < 6) {
            setRegisterError("Password must be at least 6 characters long.");
            return;
        }

        setRegisterError(null);

        try {
            const response = await registerUser(formData).unwrap();

            // Note: Backend might return user/token immediately or require email verification.
            // Based on typical flows, if success, we log them in or ask to verify.
            // Assuming backend logs in or returns success message.

            if (response.success) {
                router.push(`/verify-email?email=${encodeURIComponent(formData.email)}`);
            }

        } catch (error: any) {
            console.error("Register Error", error);
            let message = "Registration failed. Please try again.";

            if (error?.status === 'PARSING_ERROR' && error?.originalStatus === 429) {
                const backendMsg = typeof error?.data === 'string' ? error.data : "";
                const match = backendMsg.match(/after (\d+ minutes?)/);
                const time = match ? match[1] : "a few minutes";
                message = `Too many attempts. For your security, please wait ${time} before trying again.`;
            } else if (error?.originalStatus === 429 || error?.status === 429) {
                const backendMsg = typeof error?.data === 'string' ? error.data : (error?.data?.message || "");
                const match = backendMsg.match(/after (\d+ minutes?)/);
                const time = match ? match[1] : "a few minutes";
                message = `Too many attempts. For your security, please wait ${time} before trying again.`;
            } else if (error?.data?.message) {
                message = error.data.message;
            }

            setRegisterError(message);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 px-4 py-24">
            <div className="max-w-md w-full bg-white dark:bg-black border border-zinc-200 dark:border-zinc-800 p-8">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-serif mb-2">Create Account</h1>
                    <p className="text-sm text-zinc-500">Join our community of art lovers</p>
                </div>

                {registerError && (
                    <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900 text-red-600 dark:text-red-400 text-sm">
                        {registerError}
                    </div>
                )}

                <form onSubmit={handleRegister} className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-widest mb-2 text-zinc-500">First Name</label>
                            <input
                                type="text"
                                name="firstName"
                                value={formData.firstName}
                                onChange={handleChange}
                                className="w-full bg-transparent border-b border-zinc-300 dark:border-zinc-700 py-2 focus:outline-none focus:border-black dark:focus:border-white transition-colors placeholder:text-zinc-300"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-widest mb-2 text-zinc-500">Last Name</label>
                            <input
                                type="text"
                                name="lastName"
                                value={formData.lastName}
                                onChange={handleChange}
                                className="w-full bg-transparent border-b border-zinc-300 dark:border-zinc-700 py-2 focus:outline-none focus:border-black dark:focus:border-white transition-colors placeholder:text-zinc-300"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold uppercase tracking-widest mb-2 text-zinc-500">Email Address</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className="w-full bg-transparent border-b border-zinc-300 dark:border-zinc-700 py-2 focus:outline-none focus:border-black dark:focus:border-white transition-colors placeholder:text-zinc-300"
                            placeholder="yourname@gmail.com"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold uppercase tracking-widest mb-2 text-zinc-500">Password</label>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                className="w-full bg-transparent border-b border-zinc-300 dark:border-zinc-700 py-2 pr-10 focus:outline-none focus:border-black dark:focus:border-white transition-colors placeholder:text-zinc-300"
                                placeholder="minimum 6 characters"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-black dark:hover:text-white transition-colors"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                        {strengthData ? (
                            <div className="mt-2 space-y-1">
                                <div className="h-1 w-full bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                                    <div className={`h-full transition-all duration-300 ${strengthData.color} ${strengthData.width}`}></div>
                                </div>
                                <p className={`text-[10px] ${strengthData.textClass}`}>
                                    {strengthData.label}
                                    {strengthData.missing.length > 0 && ` - Missing: ${strengthData.missing.join(', ')}`}
                                </p>
                            </div>
                        ) : (
                            <div className="mt-2 space-y-1">
                                <div className="h-1 w-full bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden"></div>
                            </div>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-black dark:bg-white text-white dark:text-black py-4 text-xs font-bold uppercase tracking-[0.2em] hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Create Account"}
                    </button>
                </form>

                <div className="mt-8 text-center border-t border-zinc-100 dark:border-zinc-900 pt-8">
                    <p className="text-sm text-zinc-500">
                        Already have an account?{" "}
                        <Link href="/login" className="text-black dark:text-white font-medium hover:underline">
                            Sign In
                        </Link>
                    </p>
                </div>

                <div className="mt-2 text-center text-[14px] text-zinc-600 leading-relaxed px-2 border-t border-zinc-100 dark:border-zinc-900 pt-6">
                    <p>
                        Open a free account to follow the journey and be first in line for new paintings inspired by my flights and travels. Your account also helps keep the site safe and secure for everyone, while letting you save favorites, track orders, and enjoy faster checkout. Plus, you’ll receive release alerts and invitations to private livestreams from around the world—so you never miss the pieces that speak to you.
                    </p>
                </div>
            </div>
        </div>
    );
}
