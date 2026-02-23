"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLoginUserMutation } from "@/lib/redux/api/authApi";
import { useAppDispatch } from "@/lib/redux/hooks";
import { setUser } from "@/lib/redux/slices/authSlice";

import { Loader2, Eye, EyeOff } from "lucide-react";
import Cookies from "js-cookie";

export default function LoginPage() {
    const router = useRouter();
    const dispatch = useAppDispatch();
    const [loginUser, { isLoading }] = useLoginUserMutation();
    const [showPassword, setShowPassword] = useState(false);

    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });
    const [loginError, setLoginError] = useState<string | null>(null);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.email || !formData.password) {
            setLoginError("Please fill in all fields.");
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        if (!emailRegex.test(formData.email)) {
            setLoginError("Please enter a valid email address.");
            return;
        }

        const emailLower = formData.email.toLowerCase();
        if (emailLower.endsWith('@gmail.co') || emailLower.endsWith('@yahoo.co') || emailLower.endsWith('@hotmail.co')) {
            setLoginError("It looks like there's a typo in your email domain (e.g., .com). Please check and try again.");
            return;
        }

        if (formData.password.length < 6) {
            setLoginError("Password must be at least 6 characters long.");
            return;
        }

        setLoginError(null);

        try {
            const response = await loginUser(formData).unwrap();

            // The backend sets the cookie 'accessToken'
            // We force read it from cookies to store in Redux for the session
            const token = Cookies.get("accessToken");

            if (token) {
                dispatch(setUser({ user: response.data, token: token }));
                router.push("/");
            } else {
                // Even if token isn't readable (httpOnly), we set user state
                dispatch(setUser({ user: response.data, token: null }));
                router.push("/dashboard");
            }
        } catch (error: any) {
            console.error("Login Check", error);
            const status = error?.status;
            const originalStatus = error?.originalStatus;

            let message = "Login failed. Please check your credentials.";

            if (status === 'PARSING_ERROR' && originalStatus === 429) {
                const backendMsg = typeof error?.data === 'string' ? error.data : "";
                const match = backendMsg.match(/after (\d+ minutes?)/);
                const time = match ? match[1] : "a few minutes";
                message = `Too many attempts. For your security, please wait ${time} before trying again.`;
            } else if (originalStatus === 429 || status === 429) {
                const backendMsg = typeof error?.data === 'string' ? error.data : (error?.data?.message || "");
                const match = backendMsg.match(/after (\d+ minutes?)/);
                const time = match ? match[1] : "a few minutes";
                message = `Too many attempts. For your security, please wait ${time} before trying again.`;
            } else if (status === 401 || status === 403 || status === 400 || originalStatus === 401 || originalStatus === 403 || originalStatus === 400) {
                message = "Invalid email or password. Please check your credentials and try again.";
            } else if (error?.data?.message) {
                message = error.data.message;
            }

            setLoginError(message);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 px-4 py-24">
            <div className="max-w-md w-full bg-white dark:bg-black border border-zinc-200 dark:border-zinc-800 p-8 ">
                <div className="text-center mb-10">
                    <h1 className="text-3xl font-serif mb-2">Welcome Back</h1>
                    <p className="text-sm text-zinc-500">Sign in to access your account</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                    {loginError && (
                        <div className="bg-red-50 dark:bg-red-950/30 text-red-800 dark:text-red-400 p-4  text-sm border border-red-100 dark:border-red-900/30">
                            {loginError}
                        </div>
                    )}
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-widest mb-2 text-zinc-500">Email Address</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className="w-full bg-transparent border-b border-zinc-300 dark:border-zinc-700 py-2 focus:outline-none focus:border-black dark:focus:border-white transition-colors placeholder:text-zinc-300"
                            placeholder="name@example.com"
                        />
                    </div>

                    <div>
                        <div className="flex justify-between mb-2">
                            <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500">Password</label>
                        </div>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                value={formData.password}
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
                        <div className="mt-3">
                            <Link href="/forgot-password" className="text-xs text-zinc-500 hover:text-black dark:hover:text-white transition-colors underline hover:no-underline">
                                Forgot Password?
                            </Link>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-black dark:bg-white text-white dark:text-black py-4 text-xs font-bold uppercase tracking-[0.2em] hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Sign In"}
                    </button>
                </form>

                <div className="mt-8 text-center border-t border-zinc-100 dark:border-zinc-900 pt-8">
                    <p className="text-sm text-zinc-500">
                        Don&apos;t have an account?{" "}
                        <Link href="/register" className="text-black dark:text-white font-medium hover:underline">
                            Create Account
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
