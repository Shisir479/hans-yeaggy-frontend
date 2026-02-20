"use client";

import React from "react";
import { motion } from "framer-motion";
import {
    UserPlus,
    Upload,
    FileSignature,
    FileText,
    CreditCard,
    Palette,
    PackageCheck,
} from "lucide-react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useAppSelector } from "@/lib/redux/hooks";
import { selectCurrentUser } from "@/lib/redux/slices/authSlice";

const steps = [
    {
        id: 1,
        title: "Become a member",
        subtitle: "(It’s Free!)",
        description: [
            "To send us a photo of your custom artwork, you’ll first need to become a member.",
            "Membership is free and helps us keep our platform safe and spam-free.",
            "Once you create your account, you’ll unlock access to upload your photos and manage your orders.",
        ],
        icon: UserPlus,
    },
    {
        id: 2,
        title: "Submit Your Photo",
        description: [
            "After logging into your account, you’ll be able to upload the photo you want turned into a masterpiece.",
            "Please choose a high-quality image that clearly shows the subject.",
            "Keep in mind the background in your photo may not be replicated. As the artist, I often create custom backgrounds that complement the subject and add a unique touch.",
        ],
        icon: Upload,
    },
    {
        id: 3,
        title: "Sign The Contract",
        description: [
            "Once your photo is submitted, we’ll ask you to sign a contract granting us the rights to create the artwork based on your image.",
            "This ensures we have permission to work on your photo and protects both parties.",
        ],
        icon: FileSignature,
    },
    {
        id: 4,
        title: "Receive Your Quote",
        description: [
            "After analyzing your photo and understanding your preferences, I’ll send you a personalized Quote.",
            "Pricing depends on factors like: size, complexity, and medium (e.g., watercolor, charcoal).",
        ],
        icon: FileText,
    },
    {
        id: 5,
        title: "Pay the Deposit",
        description: [
            "If you agree to the quote, you’ll be required to pay 50% upfront to begin the project.",
            "This secures your place in my schedule and allows me to start working on your custom piece.",
        ],
        icon: CreditCard,
    },
    {
        id: 6,
        title: "Creation Timeline",
        description: [
            "Expect your beautiful piece of art to be delivered within 1-3 months from the time we receive your deposit.",
            "I take pride in ensuring every detail is just right, so quality takes precedence over speed.",
        ],
        icon: Palette,
    },
    {
        id: 7,
        title: "Delivery",
        description: [
            "Once the artwork is complete, you’ll receive a preview of the finished piece.",
            "After the remaining balance is paid, your artwork will be carefully packaged and shipped to your address.",
        ],
        icon: PackageCheck,
    },
];

const CustomPortraitProcess = () => {
    const router = useRouter();
    const user = useAppSelector(selectCurrentUser);

    const handleStepClick = (stepId: number) => {
        if (stepId === 1) {
            if (user) {
                toast.success("You are already a member!");
            } else {
                router.push("/register");
            }
        } else if (stepId === 2 || stepId === 3) {
            const element = document.getElementById("agreement-section");
            if (element) {
                element.scrollIntoView({ behavior: "smooth" });
            } else {
                toast.error("Agreement section not found on this page.");
            }
        }
    };

    return (
        <section className="py-24 px-4 bg-[#FFFAF5] dark:bg-black transition-colors duration-500 overflow-hidden relative">
            {/* Decorative Background Elements */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-gray-200/20 dark:bg-zinc-800/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-gray-200/20 dark:bg-zinc-800/20 rounded-full blur-3xl translate-y-1/3 -translate-x-1/3 pointer-events-none" />

            <div className="max-w-7xl mx-auto relative z-10">
                {/* Header */}
                <div className="text-center mb-20">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="inline-block relative"
                    >
                        <span className="absolute -top-6 -left-8 text-6xl text-gray-200 dark:text-zinc-800 font-serif opacity-50 select-none pointer-events-none">“</span>
                        <h2 className="text-4xl md:text-6xl font-serif text-gray-900 dark:text-white tracking-tight relative z-10">
                            The Process
                        </h2>
                        <span className="absolute -bottom-8 -right-8 text-6xl text-gray-200 dark:text-zinc-800 font-serif opacity-50 select-none pointer-events-none transform rotate-180">“</span>
                    </motion.div>

                    <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: "100px" }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.3, duration: 0.8 }}
                        className="h-px bg-black dark:bg-white mx-auto my-8"
                    />

                    <motion.p
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.4 }}
                        className="text-lg md:text-xl text-gray-600 dark:text-zinc-400 max-w-2xl mx-auto font-light leading-relaxed italic"
                    >
                        We’re excited to bring your memories to life through our custom paintings or charcoal artwork
                    </motion.p>
                </div>

                {/* Steps */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-16">
                    {steps.map((step, index) => (
                        <motion.div
                            key={step.id}
                            initial={{ opacity: 0, y: 50 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1, duration: 0.6 }}
                            className="group relative"
                        >
                            {/* Artistic Border/Frame */}
                            <div className="absolute inset-0 border border-gray-200 dark:border-zinc-800 transition-colors duration-500 group-hover:border-black dark:group-hover:border-white opacity-50 group-hover:opacity-100" />

                            {/* Content Container */}
                            <div
                                onClick={() => handleStepClick(step.id)}
                                className={`p-8 h-full bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm transition-all duration-500 hover:bg-white/80 dark:hover:bg-zinc-900/80 relative overflow-hidden ${[1, 2, 3].includes(step.id) ? "cursor-pointer" : ""}`}
                            >

                                {/* Large Background Number */}
                                <span className="absolute top-2 right-4 text-9xl font-serif text-gray-100 dark:text-zinc-800 transition-colors duration-500 -z-10 group-hover:text-gray-200 dark:group-hover:text-zinc-700 select-none">
                                    {step.id}
                                </span>

                                {/* Icon */}
                                <div className="mb-6 inline-block p-3 border border-gray-300 dark:border-zinc-700 rounded-none transform rotate-0 transition-transform duration-500 group-hover:rotate-45 origin-center bg-white dark:bg-black">
                                    <step.icon className="w-6 h-6 text-gray-900 dark:text-white transform transition-transform duration-500 group-hover:-rotate-45" />
                                </div>

                                {/* Text Content */}
                                <div className="relative">
                                    <h3 className={`text-2xl font-serif text-gray-900 dark:text-white mb-2 tracking-wide ${[1, 2, 3].includes(step.id) ? "underline decoration-1 decoration-gray-400 underline-offset-4" : ""}`}>
                                        {step.title}
                                    </h3>
                                    {step.subtitle && (
                                        <p className="text-sm font-medium text-gray-500 dark:text-zinc-500 uppercase tracking-widest mb-4">
                                            {step.subtitle}
                                        </p>
                                    )}
                                    {!step.subtitle && <div className="mb-4"></div>}

                                    <div className="space-y-3">
                                        {step.description.map((line, i) => (
                                            <p key={i} className="text-gray-600 dark:text-zinc-400 text-sm font-light leading-relaxed border-l border-gray-200 dark:border-zinc-800 pl-4 transition-colors duration-300 group-hover:border-gray-400 dark:group-hover:border-zinc-600">
                                                {line}
                                            </p>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default CustomPortraitProcess;
