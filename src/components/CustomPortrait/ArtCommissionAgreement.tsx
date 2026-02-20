"use client"
import React, { useState, useEffect } from "react";
import { TbFidgetSpinner } from "react-icons/tb";
import { X } from "lucide-react";
import { useCreateCustomPortraitMutation } from "@/lib/redux/api/customPortraitApi";
import { toast } from "react-hot-toast";
import { useAppSelector } from "@/lib/redux/hooks";
import { selectCurrentUser } from "@/lib/redux/slices/authSlice";

const ArtistCommissionAgreement = () => {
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
      // Cast user to any to access potential phone number fields safely if type is incomplete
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
      const totalFiles = [...currentFiles, ...newFiles].slice(0, 3); // Limit to 3 just in case

      if (currentFiles.length + newFiles.length > 3) {
        toast.error("You can upload a maximum of 3 images.");
        // We still set the sliced files to be helpful, or we could return. 
        // Let's set the valid ones up to 3.
      }

      setFormData({ ...formData, image: totalFiles });
    }
    // Reset the input value so the same file can be selected again if needed
    e.target.value = "";
  };

  const handleCheckboxChange = () => {
    setIsAccepted(!isAccepted);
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
    // Corrected typo from isAggreed to isAgreed
    payload.append("isAggreed", "true");

    if (formData.image) {
      formData.image.forEach((file) => {
        payload.append("portraitImage", file);
      });
    }

    try {
      await createCustomPortrait(payload).unwrap();
      toast.success("Your Portrait commission has been submitted!");
      setFormData({
        name: "",
        address: "",
        phone: "",
        email: "",
        image: null,
      });
      setIsAccepted(false);
    } catch (error: any) {
      console.error("Submission Error:", error);

      const errorMessage = error?.data?.message || error?.data?.error || "Something went wrong. Please try again.";
      toast.error(`Error: ${errorMessage}`);
    }
  };

  return (
    <div id="agreement-section" className="max-w-4xl mx-auto p-4 bg-white dark:bg-black mt-10 mb-10 border-t-2 border-black dark:border-white transition-colors duration-300">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="w-px h-12 bg-black dark:bg-white mx-auto mb-4"></div>
        <h1 className="text-3xl italic text-black dark:text-white mb-4 tracking-tight">
          COMMISSION AGREEMENT
        </h1>
        <div className="flex items-center justify-center gap-4 mb-4">
          <div className="w-16 h-px bg-black dark:bg-white"></div>
          <div className="w-2 h-2 bg-black dark:bg-white rotate-45"></div>
          <div className="w-16 h-px bg-black dark:bg-white"></div>
        </div>
        <p className="text-gray-600 dark:text-zinc-400 text-sm font-light">
          Please review all terms carefully before proceeding
        </p>
      </div>

      {/* Terms and Conditions */}
      <div className="h-64 overflow-y-auto p-4 border border-black dark:border-zinc-700 bg-white dark:bg-zinc-900 shadow-inner mb-8">
        <p className="mb-4 text-gray-700 dark:text-zinc-300 text-sm leading-relaxed">
          This agreement (the &ldquo;Agreement&rdquo;) is made and entered into as of the date of submission by the
          customer (the &ldquo;Client&rdquo;) on <span className="font-bold text-black dark:text-white">www.hansyaeggy.com</span> (the &ldquo;Website&rdquo;),
          for the creation of custom artwork by <span className="font-bold text-black dark:text-white">Hans Yaeggy</span> (the &ldquo;Artist&rdquo;).
        </p>
        <ol className="list-none space-y-6">
          {/* 1. Scope of Work */}
          <li className="flex border-l border-black dark:border-white pl-4">
            <span className="font-bold text-base text-black dark:text-white w-8 text-left shrink-0">
              1.
            </span>
            <div className="flex-1">
              <h2 className="font-bold text-base text-black dark:text-white inline font-serif">
                Scope of Work
              </h2>
              <p className="text-gray-700 dark:text-zinc-300 mt-2 leading-relaxed text-sm">
                The Client may submit a picture or design to the Artist for consideration. The Artist reserves the
                sole right to accept or decline any project, without obligation to provide an explanation.
              </p>
            </div>
          </li>

          {/* 2. Timeline */}
          <li className="flex border-l border-black dark:border-white pl-4">
            <span className="font-bold text-base text-black dark:text-white w-8 text-left shrink-0">
              2.
            </span>
            <div className="flex-1">
              <h2 className="font-bold text-base text-black dark:text-white inline font-serif">
                Timeline
              </h2>
              <p className="text-gray-700 dark:text-zinc-300 mt-2 leading-relaxed text-sm">
                The Artist will complete the artwork within one to three months, depending on the complexity
                of the subject and current workload. This timeline is an estimate and may be subject to change
                with notice to the Client.
              </p>
            </div>
          </li>

          {/* 3. Pricing and Payment Terms */}
          <li className="flex border-l border-black dark:border-white pl-4">
            <span className="font-bold text-base text-black dark:text-white w-8 text-left shrink-0">
              3.
            </span>
            <div className="flex-1">
              <h2 className="font-bold text-base text-black dark:text-white inline font-serif">
                Pricing and Payment Terms
              </h2>
              <ul className="list-none mt-2 text-gray-700 dark:text-zinc-300 space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <span className="font-bold text-black dark:text-white min-w-[24px]">3.1</span>
                  <span>
                    The price of the artwork will vary based on the complexity of the subject and will be agreed
                    upon in writing between the Artist and the Client before any work begins.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-black dark:text-white min-w-[24px]">3.2</span>
                  <span>
                    The Client agrees to pay 50% of the total price upfront as a non-refundable deposit. The
                    remaining 50% will be paid upon completion of the artwork.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-black dark:text-white min-w-[24px]">3.3</span>
                  <span>
                    If the Client is unsatisfied with the completed artwork, they are not obligated to pay the
                    remaining 50% balance. However, the upfront deposit will not be refunded, and the Client
                    forfeits any claim to the completed artwork.
                  </span>
                </li>
              </ul>
            </div>
          </li>

          {/* 4. Copyright and Ownership */}
          <li className="flex border-l border-black dark:border-white pl-4">
            <span className="font-bold text-base text-black dark:text-white w-8 text-left shrink-0">
              4.
            </span>
            <div className="flex-1">
              <h2 className="font-bold text-base text-black dark:text-white inline font-serif">
                Copyright and Ownership
              </h2>
              <p className="text-gray-700 dark:text-zinc-300 mt-2 leading-relaxed text-sm">
                The Artist retains all rights to the completed artwork, including but not limited to reproduction
                and distribution rights. The Client receives a physical or digital copy of the artwork as agreed
                upon but does not gain any copyright or reproduction rights.
              </p>
            </div>
          </li>

          {/* 5. Client Submission Guidelines */}
          <li className="flex border-l border-black dark:border-white pl-4">
            <span className="font-bold text-base text-black dark:text-white w-8 text-left shrink-0">
              5.
            </span>
            <div className="flex-1">
              <h2 className="font-bold text-base text-black dark:text-white inline font-serif">
                Client Submission Guidelines
              </h2>
              <ul className="list-none mt-2 text-gray-700 dark:text-zinc-300 space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <span className="font-bold text-black dark:text-white min-w-[24px]">5.1</span>
                  <span>
                    The Client represents and warrants that any picture or design submitted does not infringe on
                    the intellectual property rights of any third party and is free of offensive, illegal, or otherwise
                    objectionable content.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-black dark:text-white min-w-[24px]">5.2</span>
                  <span>
                    The Artist reserves the right to decline any submission at their sole discretion.
                  </span>
                </li>
              </ul>
            </div>
          </li>

          {/* 6. Termination */}
          <li className="flex border-l border-black dark:border-white pl-4">
            <span className="font-bold text-base text-black dark:text-white w-8 text-left shrink-0">
              6.
            </span>
            <div className="flex-1">
              <h2 className="font-bold text-base text-black dark:text-white inline font-serif">
                Termination
              </h2>
              <p className="text-gray-700 dark:text-zinc-300 mt-2 leading-relaxed text-sm">
                The Artist may terminate this Agreement at any time if the Client breaches any terms or if
                unforeseen circumstances arise that prevent the completion of the artwork. In such cases, the
                deposit is non-refundable.
              </p>
            </div>
          </li>

          {/* 7. Limitation of Liability */}
          <li className="flex border-l border-black dark:border-white pl-4">
            <span className="font-bold text-base text-black dark:text-white w-8 text-left shrink-0">
              7.
            </span>
            <div className="flex-1">
              <h2 className="font-bold text-base text-black dark:text-white inline font-serif">
                Limitation of Liability
              </h2>
              <p className="text-gray-700 dark:text-zinc-300 mt-2 leading-relaxed text-sm">
                The Artist is not liable for delays or inability to complete the artwork due to circumstances
                beyond their control, including but not limited to acts of God, illness, or supply chain issues.
              </p>
            </div>
          </li>

          {/* 8. Entire Agreement */}
          <li className="flex border-l border-black dark:border-white pl-4">
            <span className="font-bold text-base text-black dark:text-white w-8 text-left shrink-0">
              8.
            </span>
            <div className="flex-1">
              <h2 className="font-bold text-base text-black dark:text-white inline font-serif">
                Entire Agreement
              </h2>
              <p className="text-gray-700 dark:text-zinc-300 mt-2 leading-relaxed text-sm">
                This Agreement constitutes the entire understanding between the Artist and the Client and
                supersedes any prior agreements, representations, or understandings, whether written or oral.
                By submitting a request through the Website and paying the initial deposit, the Client
                acknowledges and agrees to the terms outlined in this Agreement.
              </p>
            </div>
          </li>
        </ol>
      </div>

      {/* Accept Terms */}
      <div className="mb-12 md:p-5 p-2 bg-white dark:bg-black border-l border-black dark:border-white">
        <label className="flex items-center space-x-4 cursor-pointer group">
          <input
            type="checkbox"
            checked={isAccepted}
            onChange={handleCheckboxChange}
            className="h-5 w-5 border border-black dark:border-white bg-white dark:bg-black checked:bg-black dark:checked:bg-white focus:ring-0 focus:ring-offset-0 cursor-pointer"
          />
          <span className="text-black dark:text-white text-xl font-serif group-hover:opacity-70 transition-opacity">
            I agree to the terms and conditions outlined above
          </span>
        </label>
      </div>

      {/* Form Fields */}
      <div className="space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Name */}
          <div>
            <label className="block font-serif text-black dark:text-white text-xl mb-3">
              Full Name
            </label>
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
            <label className="block font-serif text-black dark:text-white text-xl mb-3">
              Email Address
            </label>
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
          <label className="block font-serif text-black dark:text-white text-xl mb-3">
            Phone Number
          </label>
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
          <label className="block font-serif text-black dark:text-white text-xl mb-3">
            Delivery Address
          </label>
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
          <label className="block font-serif text-black dark:text-white text-xl mb-3">
            Reference Photo
          </label>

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
                      className="absolute top-1 right-1 bg-black/70 hover:bg-black text-white p-1 transition-colors rounded-none"
                      aria-label="Remove image"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Helper Text */}
            {formData.image && formData.image.length > 0 && (
              <p className="text-zinc-500 text-xs italic">
                {formData.image.length}/3 images uploaded. Click &apos;X&apos; to remove.
              </p>
            )}

            {/* File Input */}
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
            className={` w-7/12 mx-auto md:py-3 md:px-3 py-1 px-2 font-serif md:text-lg text-[14px] transition-all duration-300 shadow-xl flex items-center justify-center gap-4 border ${isAccepted && !isLoading && user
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
  );
};

export default ArtistCommissionAgreement;