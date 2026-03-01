"use client";
import React, { useState, useEffect } from "react";
import { TbFidgetSpinner } from "react-icons/tb";
import { X } from "lucide-react";
import { useCreateCustomPortraitMutation } from "@/lib/redux/api/customPortraitApi";
import { toast } from "react-hot-toast";
import { useAppSelector } from "@/lib/redux/hooks";
import { selectCurrentUser } from "@/lib/redux/slices/authSlice";
import PortraitCarousel from "@/components/CustomPortrait/PortraitCarousel";
import CustomPortraitAgreementTerms from "@/components/CustomPortrait/CustomPortraitAgreement";

const CustomPortraitPageClient = () => {
    const user = useAppSelector(selectCurrentUser);
    const [createCustomPortrait, { isLoading }] = useCreateCustomPortraitMutation();
    const [isAccepted, setIsAccepted] = useState(false);
    const [formData, setFormData] = useState<{
        name: string;
        address: string;
        phone: string;
        email: string;
        image: File[] | null;
    }>({
        name: "",
        address: "",
        phone: "",
        email: "",
        image: null,
    });

    useEffect(() => {
        if (user) {
            const u = user as any;
            setFormData((prev) => ({
                ...prev,
                name: user.firstName ? `${user.firstName} ${user.lastName || ""}`.trim() : prev.name,
                email: user.email || prev.email,
                phone: u.phoneNumber || u.phone || u.contactNumber || prev.phone,
            }));
        }
    }, [user]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { files } = e.target;
        if (files) {
            const newFiles = Array.from(files);
            const currentFiles = formData.image || [];
            const totalFiles = [...currentFiles, ...newFiles].slice(0, 3);
            if (currentFiles.length + newFiles.length > 3) {
                toast.error("You can upload a maximum of 3 images.");
            }
            setFormData({ ...formData, image: totalFiles });
        }
        e.target.value = "";
    };

    const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        if (!isAccepted) {
            alert("You must accept the terms and conditions.");
            return;
        }
        if (!user) {
            toast.error("Please login to submit a custom portrait request.");
            return;
        }
        const payload = new FormData();
        payload.append("fullName", formData.name);
        payload.append("deliveryAddress", formData.address);
        payload.append("phoneNumber", formData.phone);
        payload.append("email", formData.email);
        payload.append("isAggreed", "true");
        if (formData.image) {
            formData.image.forEach((file) => {
                payload.append("portraitImage", file);
            });
        }
        try {
            await createCustomPortrait(payload).unwrap();
            toast.success("Your Portrait commission has been submitted!");
            setFormData({ name: "", address: "", phone: "", email: "", image: null });
            setIsAccepted(false);
        } catch (error: any) {
            const errorMessage = error?.data?.message || error?.data?.error || "Something went wrong. Please try again.";
            toast.error(`Error: ${errorMessage}`);
        }
    };

    return (
        <div className="bg-white dark:bg-black transition-colors duration-300">

            {/* ── TOP ROW: Carousel (left) + Agreement Terms + Checkbox (right) ── */}
            <div className="max-w-[1400px] mx-auto px-4 lg:px-12 pt-16 grid lg:grid-cols-2 grid-cols-1 gap-8 lg:gap-16 items-stretch">

                {/* LEFT: Portrait Carousel */}
                <PortraitCarousel />

                {/* RIGHT: Agreement Terms + Checkbox */}
                <div className="flex flex-col bg-white dark:bg-black pt-10 lg:pt-0 lg:h-full lg:min-h-0">
                    {/* Terms */}
                    <div className="flex-1 min-h-0">
                        <CustomPortraitAgreementTerms />
                    </div>

                    {/* Checkbox — right below the terms box, inside right column */}
                    <div className="pl-4 ml-0 lg:ml-10 py-5 border-l border-black dark:border-white bg-white dark:bg-black mt-2 shrink-0">
                        <label className="flex items-center space-x-4 cursor-pointer group">
                            <input
                                type="checkbox"
                                checked={isAccepted}
                                onChange={() => setIsAccepted(!isAccepted)}
                                className="h-4 w-4 rounded-sm border border-gray-500 checked:bg-black dark:checked:bg-white focus:ring-0 focus:ring-offset-0 cursor-pointer transition-colors"
                            />
                            <span className="text-black dark:text-white text-[15px] md:text-[18px] font-serif group-hover:opacity-70 transition-opacity">
                                I agree to the terms and conditions outlined above
                            </span>
                        </label>
                    </div>
                </div>
            </div>

            {/* ── BOTTOM: Full-width flat Form ── */}
            <div className="w-full bg-white dark:bg-black px-4 lg:px-12 pb-24 md:mt-10 mt-5">
                <div className="max-w-[1400px] mx-auto">

                    {/* Form heading */}
                    <div className="text-center mb-12">
                        <div className="w-px h-10 bg-black dark:bg-white mx-auto mb-4" />
                        <h2 className="text-2xl md:text-3xl italic text-black dark:text-white mb-3 tracking-tight">
                            SUBMIT YOUR COMMISSION REQUEST
                        </h2>
                        <div className="flex items-center justify-center gap-4 mb-3">
                            <div className="w-16 h-px bg-black dark:bg-white" />
                            <div className="w-2 h-2 bg-black dark:bg-white rotate-45" />
                            <div className="w-16 h-px bg-black dark:bg-white" />
                        </div>
                        <p className="text-gray-500 dark:text-zinc-400 text-sm font-light">
                            Fill in your details below to request a custom portrait
                        </p>
                    </div>

                    {/* Form Fields */}
                    <div className="space-y-10">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            {/* Name */}
                            <div>
                                <label className="block font-serif text-black dark:text-white text-xl mb-3">Full Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    className="w-full border border-black dark:border-white md:p-3 p-2 focus:border-gray-600 focus:outline-none transition-colors bg-white dark:bg-zinc-900 text-black dark:text-white text-lg"
                                    placeholder="Enter your name"
                                    required
                                />
                            </div>

                            {/* Email */}
                            <div>
                                <label className="block font-serif text-black dark:text-white text-xl mb-3">Email Address</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    className="w-full border border-black dark:border-white md:p-3 p-2 focus:border-gray-600 focus:outline-none transition-colors bg-white dark:bg-zinc-900 text-black dark:text-white text-lg"
                                    placeholder="your@email.com"
                                    required
                                />
                            </div>
                        </div>

                        {/* Phone */}
                        <div>
                            <label className="block font-serif text-black dark:text-white text-xl mb-3">Phone Number</label>
                            <input
                                type="text"
                                name="phone"
                                value={formData.phone}
                                onChange={handleInputChange}
                                className="w-full border border-black dark:border-white md:p-3 p-2 focus:border-gray-600 focus:outline-none transition-colors bg-white dark:bg-zinc-900 text-black dark:text-white text-lg"
                                placeholder="+1 (555) 000-0000"
                                required
                            />
                        </div>

                        {/* Address */}
                        <div>
                            <label className="block font-serif text-black dark:text-white text-xl mb-3">Delivery Address</label>
                            <input
                                type="text"
                                name="address"
                                value={formData.address}
                                onChange={handleInputChange}
                                className="w-full border border-black dark:border-white md:p-3 p-2 focus:border-gray-600 focus:outline-none transition-colors bg-white dark:bg-zinc-900 text-black dark:text-white text-lg"
                                placeholder="Your full address"
                                required
                            />
                        </div>

                        {/* Upload Photo */}
                        <div>
                            <label className="block font-serif text-black dark:text-white text-xl mb-3">Reference Photo</label>
                            <div className="space-y-4">
                                {/* Image Previews */}
                                {formData.image && formData.image.length > 0 && (
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                        {formData.image.map((file, index) => (
                                            <div key={index} className="relative aspect-[4/3] w-full overflow-hidden border border-black dark:border-white">
                                                <img
                                                    src={URL.createObjectURL(file)}
                                                    alt={`Reference Preview ${index + 1}`}
                                                    className="w-full h-full object-cover"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const newImages = formData.image?.filter((_, i) => i !== index) || null;
                                                        setFormData({ ...formData, image: newImages && newImages.length > 0 ? newImages : null });
                                                    }}
                                                    className="absolute top-1 right-1 bg-black/70 hover:bg-black text-white p-1 transition-colors"
                                                    aria-label="Remove image"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {formData.image && formData.image.length > 0 && (
                                    <p className="text-zinc-500 text-xs italic">
                                        {formData.image.length}/3 images uploaded. Click &apos;X&apos; to remove.
                                    </p>
                                )}

                                {(!formData.image || formData.image.length < 3) && (
                                    <input
                                        type="file"
                                        name="image"
                                        onChange={handleFileChange}
                                        accept="image/*"
                                        multiple
                                        className={`w-full border md:p-3 p-2 file:mr-4 file:py-1 file:px-5 file:border file:font-serif file:text-lg ${isAccepted
                                            ? "border-black dark:border-white file:border-black dark:file:border-white file:bg-black dark:file:bg-white file:text-white dark:file:text-black hover:file:bg-white dark:hover:file:bg-black hover:file:text-black dark:hover:file:text-white cursor-pointer bg-white dark:bg-zinc-900 text-black dark:text-white"
                                            : "border-gray-300 dark:border-zinc-700 bg-gray-100 dark:bg-zinc-800 cursor-not-allowed file:border-gray-300 dark:file:border-zinc-700 file:bg-gray-300 dark:file:bg-zinc-800 file:text-gray-500"
                                            } transition-colors`}
                                        disabled={!isAccepted || isLoading}
                                        required={!formData.image || formData.image.length === 0}
                                    />
                                )}
                            </div>
                        </div>

                        {/* Submit Button */}
                        <div className="flex flex-col items-center gap-4">
                            <button
                                onClick={handleSubmit}
                                className={`w-7/12 mx-auto md:py-3 md:px-3 py-1 px-2 font-serif md:text-lg text-[14px] transition-all duration-300 shadow-xl flex items-center justify-center gap-4 border ${isAccepted && !isLoading && user
                                    ? "bg-black dark:bg-white text-white dark:text-black border-black dark:border-white hover:bg-white dark:hover:bg-black hover:text-black dark:hover:text-white"
                                    : "bg-gray-400 text-gray-700 border-gray-400 cursor-not-allowed"
                                    }`}
                                disabled={!isAccepted || isLoading || !user}
                            >
                                {isLoading ? (
                                    <>
                                        <TbFidgetSpinner className="animate-spin w-7 h-7" />
                                        <span>SUBMITTING REQUEST...</span>
                                    </>
                                ) : (
                                    "SUBMIT COMMISSION REQUEST"
                                )}
                            </button>
                            {!user && (
                                <p className="text-red-500 text-sm font-medium italic animate-pulse">
                                    * You must be logged in to submit a custom portrait request.
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>

        </div>
    );
};

export default CustomPortraitPageClient;
