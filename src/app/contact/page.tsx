"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Mail, Phone, MapPin, ArrowUpRight, Circle, Loader2 } from "lucide-react";
import { toast } from "react-hot-toast";
import { useCreateContactMutation } from "@/lib/redux/api/contactApi";
import { useAppSelector } from "@/lib/redux/hooks";

// ─── Nominatim suggestion type ───────────────────────────────────────────────
interface NominatimResult {
  place_id: number;
  display_name: string;
  address: {
    road?: string;
    city?: string;
    state?: string;
    country?: string;
    postcode?: string;
  };
}

// ─── Address Autocomplete Component ──────────────────────────────────────────
function AddressAutocomplete({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (val: string) => void;
  error?: string;
}) {
  const [suggestions, setSuggestions] = useState<NominatimResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [inputValue, setInputValue] = useState(value);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Sync external clear (e.g. form reset)
  useEffect(() => {
    setInputValue(value);
  }, [value]);

  const fetchSuggestions = useCallback(async (query: string) => {
    if (query.trim().length < 3) {
      setSuggestions([]);
      setShowDropdown(false);
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&addressdetails=1&limit=6`,
        { headers: { "Accept-Language": "en" } }
      );
      const data: NominatimResult[] = await res.json();
      setSuggestions(data);
      setShowDropdown(data.length > 0);
    } catch {
      setSuggestions([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputValue(val);
    onChange(val);

    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => fetchSuggestions(val), 450);
  };

  const handleSelect = (result: NominatimResult) => {
    const selected = result.display_name;
    setInputValue(selected);
    onChange(selected);
    setSuggestions([]);
    setShowDropdown(false);
  };

  return (
    <div ref={containerRef} className="relative group">
      <Label
        htmlFor="address"
        className="text-xs tracking-[0.3em] font-light uppercase text-neutral-500 mb-2 md:mb-4 block"
      >
        Your Address
      </Label>

      {/* Input wrapper */}
      <div className="relative">
        <Input
          id="address"
          name="address"
          type="text"
          autoComplete="off"
          value={inputValue}
          onChange={handleInputChange}
          onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
          className="bg-transparent border-0 border-b-2 border-neutral-900/20 dark:border-white/20 rounded-none h-12 md:h-14 text-sm md:text-xl font-light focus:border-neutral-900 dark:focus:border-white focus:ring-0 transition-all px-0 dark:placeholder:text-gray-500 pr-8"
          placeholder="Start typing your address..."
        />
        {isLoading && (
          <div className="absolute right-0 top-1/2 -translate-y-1/2">
            <Loader2 className="h-4 w-4 animate-spin text-neutral-400" />
          </div>
        )}
      </div>

      {/* Focus underline animation */}
      <div className="absolute bottom-0 left-0 w-full h-px bg-neutral-900 dark:bg-white scale-x-0 group-focus-within:scale-x-100 transition-transform duration-500 origin-left" />

      {/* Error */}
      {error && (
        <p className="text-red-500 text-xs mt-1 absolute top-full left-0">{error}</p>
      )}

      {/* Suggestions Dropdown */}
      {showDropdown && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 overflow-hidden shadow-2xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900">
          {/* Dropdown header */}
          <div className="px-4 py-2 border-b border-neutral-100 dark:border-neutral-800 flex items-center gap-2">
            <MapPin className="h-3 w-3 text-neutral-400" />
            <span className="text-[10px] tracking-[0.25em] uppercase text-neutral-400 font-light">
              Suggestions
            </span>
          </div>

          {suggestions.map((s, i) => {
            // Split display name into primary + secondary parts
            const parts = s.display_name.split(", ");
            const primary = parts.slice(0, 2).join(", ");
            const secondary = parts.slice(2).join(", ");

            return (
              <button
                key={s.place_id}
                type="button"
                onClick={() => handleSelect(s)}
                className="w-full text-left px-4 py-3 flex items-start gap-3 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors duration-150 border-b border-neutral-100/50 dark:border-neutral-800/50 last:border-0 group/item"
              >
                {/* Index number — editorial style */}
                <span className="text-[10px] tracking-widest text-neutral-300 dark:text-neutral-600 font-light mt-1 min-w-[1.5rem]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-light text-neutral-800 dark:text-neutral-100 truncate group-hover/item:translate-x-1 transition-transform duration-200">
                    {primary}
                  </p>
                  {secondary && (
                    <p className="text-xs text-neutral-400 dark:text-neutral-500 font-light truncate mt-0.5">
                      {secondary}
                    </p>
                  )}
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 text-neutral-300 dark:text-neutral-600 mt-0.5 opacity-0 group-hover/item:opacity-100 transition-opacity flex-shrink-0" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Main Contact Page ────────────────────────────────────────────────────────
export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    address: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });

  const user = useAppSelector((state) => state.auth.user);
  const [createContact] = useCreateContactMutation();

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setCursorPos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    if (!user) {
      toast.error("Please login to send a message.");
      return;
    }

    const newErrors: Record<string, string> = {};

    if (!formData.name) newErrors.name = "Name is required.";
    if (!formData.email) newErrors.email = "Email is required.";
    if (!formData.subject) newErrors.subject = "Subject is required.";
    else if (formData.subject.length < 12) newErrors.subject = "Subject must be at least 12 characters long!";

    if (!formData.message) newErrors.message = "Message is required.";
    else if (formData.message.length < 24) newErrors.message = "Message must be at least 24 characters long!";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        fullName: formData.name,
        email: formData.email,
        address: formData.address,
        subject: formData.subject,
        message: formData.message,
      };

      const res = await createContact(payload).unwrap();
      toast.success(res.message || "Thank you for reaching out! I will get back to you soon.");
      setFormData({ name: "", email: "", address: "", subject: "", message: "" });
    } catch (err: any) {
      if (err?.data?.errorSources && Array.isArray(err.data.errorSources)) {
        const backendErrors: Record<string, string> = {};
        err.data.errorSources.forEach((errorSrc: any) => {
          if (errorSrc.path && errorSrc.path.length > 0) {
            const fieldName = errorSrc.path[0] === 'fullName' ? 'name' : errorSrc.path[0];
            backendErrors[fieldName] = errorSrc.message;
          } else {
            toast.error(errorSrc.message);
          }
        });
        setErrors(backendErrors);
      } else {
        toast.error(err?.data?.message || err?.message || "Failed to send message. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setErrors({ ...errors, [e.target.name]: "" });
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="min-h-screen bg-white dark:bg-black text-neutral-900 dark:text-neutral-100 relative overflow-hidden transition-colors duration-300">
      <div className="absolute top-1/2 right-1/3 w-2 h-2 bg-neutral-900 dark:bg-white rounded-full opacity-20 animate-ping"></div>

      {/* Grid pattern */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,0,0,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.02) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
        }}
      ></div>
      <div className="absolute inset-0 dark:opacity-5 pointer-events-none opacity-0"
        style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
          backgroundSize: "80px 80px"
        }}
      />

      <div className="container mx-auto py-12 px-4 sm:px-6 md:py-24 relative z-10">
        <div className=" max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-16 md:mb-24 relative">
            <div className="flex items-center gap-4 mb-4 md:mb-8">
              <div className="w-10 md:w-16 h-px bg-neutral-900 dark:bg-white"></div>
              <span className="text-xs tracking-[0.3em] font-light uppercase text-neutral-500">
                Contact
              </span>
            </div>
            <h1 className="text-3xl md:text-5xl font-extralight tracking-tight mb-4 md:mb-8 leading-tight italic">
              Get In Touch
            </h1>
            <p className="text-xl md:text-2xl text-neutral-400 max-w-2xl font-light leading-relaxed">
              Let&#39;s collaborate on something exceptional
            </p>
          </div>

          {/* Two Column Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-neutral-900/10 dark:bg-neutral-100/10 mb-16 md:mb-24">
            {/* Email Card */}
            <div
              className="relative bg-white dark:bg-black p-8 md:p-12 group cursor-pointer overflow-hidden"
              onMouseEnter={() => setHoveredCard("email")}
              onMouseLeave={() => setHoveredCard(null)}
            >
              <div
                className={`absolute inset-0 border-2 border-neutral-900 dark:border-white transition-all duration-500 ${hoveredCard === "email"
                  ? "scale-100 opacity-100"
                  : "scale-95 opacity-0"
                  }`}
              ></div>
              <div className="relative z-10">
                <div className="mb-8 md:mb-12">
                  <div className="w-10 h-10 md:w-12 md:h-12 border-2 border-neutral-900 dark:border-white rounded-full flex items-center justify-center mb-4 md:mb-6 group-hover:rotate-90 transition-transform duration-500">
                    <Mail className="h-4 w-4 md:h-5 md:w-5" />
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="text-xs tracking-[0.3em] font-light uppercase text-neutral-500">
                    Email
                  </div>
                  <a
                    href="mailto:Contact@hansyaeggy.com"
                    className="text-lg md:text-xl font-light block hover:translate-x-2 transition-transform duration-300"
                  >
                    Contact@hansyaeggy.com
                  </a>
                </div>
              </div>
              <div
                className="absolute bottom-0 left-0 w-full h-px bg-neutral-900 dark:bg-white origin-left transition-all duration-500"
                style={{
                  transform:
                    hoveredCard === "email" ? "scaleX(1)" : "scaleX(0)",
                }}
              ></div>
            </div>

            {/* Location Card */}
            <div
              className="relative bg-white dark:bg-black p-8 md:p-12 group cursor-pointer overflow-hidden"
              onMouseEnter={() => setHoveredCard("location")}
              onMouseLeave={() => setHoveredCard(null)}
            >
              <div
                className={`absolute inset-0 border-2 border-neutral-900 dark:border-white transition-all duration-500 ${hoveredCard === "location"
                  ? "scale-100 opacity-100"
                  : "scale-95 opacity-0"
                  }`}
              ></div>
              <div className="relative z-10">
                <div className="mb-8 md:mb-12">
                  <div className="w-10 h-10 md:w-12 md:h-12 border-2 border-neutral-900 dark:border-white rounded-full flex items-center justify-center mb-4 md:mb-6 group-hover:rotate-90 transition-transform duration-500">
                    <MapPin className="h-4 w-4 md:h-5 md:w-5" />
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="text-xs tracking-[0.3em] font-light uppercase text-neutral-500">
                    Studio
                  </div>
                  <p className="text-lg md:text-xl font-light leading-relaxed">
                    Online Based Studio
                    <br />
                    Global Availability
                  </p>
                </div>
              </div>
              <div
                className="absolute bottom-0 left-0 w-full h-px bg-neutral-900 dark:bg-white origin-left transition-all duration-500"
                style={{
                  transform:
                    hoveredCard === "location" ? "scaleX(1)" : "scaleX(0)",
                }}
              ></div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="relative border-2 border-neutral-900/20 dark:border-white/20 p-5 md:p-20 bg-neutral-50 dark:bg-neutral-900">
            <div className="absolute top-0 left-0 w-10 h-10 md:w-20 md:h-20 border-t-2 border-l-2 md:border-t-4 md:border-l-4 border-neutral-900 dark:border-white"></div>
            <div className="absolute bottom-0 right-0 w-10 h-10 md:w-20 md:h-20 border-b-2 border-r-2 md:border-b-4 md:border-r-4 border-neutral-900 dark:border-white"></div>

            <div className="mb-10 md:mb-16">
              <h2 className="text-3xl md:text-5xl font-extralight mb-4 md:mb-6 tracking-tight">
                Send Message
              </h2>
              <div className="w-24 md:w-32 h-px bg-neutral-900 dark:bg-white"></div>
            </div>

            <div className="space-y-8 md:space-y-12">
              {/* Row 1: Name + Email */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
                <div className="relative group">
                  <Label
                    htmlFor="name"
                    className="text-xs tracking-[0.3em] font-light uppercase text-neutral-500 mb-2 md:mb-4 block"
                  >
                    Your Name
                  </Label>
                  <Input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="bg-transparent border-0 border-b-2 border-neutral-900/20 dark:border-white/20 rounded-none h-12 md:h-14 text-sm md:text-xl font-light focus:border-neutral-900 dark:focus:border-white focus:ring-0 transition-all px-0 dark:placeholder:text-gray-500"
                    placeholder="Enter your name"
                  />
                  <div className="absolute bottom-0 left-0 w-full h-px bg-neutral-900 dark:bg-white scale-x-0 group-focus-within:scale-x-100 transition-transform duration-500 origin-left"></div>
                  {errors.name && <p className="text-red-500 text-xs mt-1 absolute top-full left-0">{errors.name}</p>}
                </div>

                <div className="relative group">
                  <Label
                    htmlFor="email"
                    className="text-xs tracking-[0.3em] font-light uppercase text-neutral-500 mb-2 md:mb-4 block"
                  >
                    Email Address
                  </Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="bg-transparent border-0 border-b-2 border-neutral-900/20 dark:border-white/20 rounded-none h-12 md:h-14 text-sm md:text-xl font-light focus:border-neutral-900 dark:focus:border-white focus:ring-0 transition-all px-0 dark:placeholder:text-gray-500"
                    placeholder="Enter your email"
                  />
                  <div className="absolute bottom-0 left-0 w-full h-px bg-neutral-900 dark:bg-white scale-x-0 group-focus-within:scale-x-100 transition-transform duration-500 origin-left"></div>
                  {errors.email && <p className="text-red-500 text-xs mt-1 absolute top-full left-0">{errors.email}</p>}
                </div>
              </div>

              {/* Row 2: Address Autocomplete (full width) */}
              <AddressAutocomplete
                value={formData.address}
                onChange={(val) => {
                  setErrors({ ...errors, address: "" });
                  setFormData({ ...formData, address: val });
                }}
                error={errors.address}
              />

              {/* Row 3: Subject */}
              <div className="relative group">
                <div className="flex justify-between items-end mb-2 md:mb-4">
                  <Label
                    htmlFor="subject"
                    className="text-xs tracking-[0.3em] font-light uppercase text-neutral-500 block"
                  >
                    Subject
                  </Label>
                  <span className={`text-xs font-light ${formData.subject.length > 0 && formData.subject.length < 12 ? "text-red-500 font-medium" : "text-neutral-500"}`}>
                    {formData.subject.length}/256
                  </span>
                </div>
                <Input
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  className="bg-transparent border-0 border-b-2 border-neutral-900/20 dark:border-white/20 rounded-none h-12 md:h-14 text-sm md:text-xl font-light focus:border-neutral-900 dark:focus:border-white focus:ring-0 transition-all px-0 dark:placeholder:text-gray-500"
                  placeholder="Enter the subject"
                  maxLength={256}
                />
                <div className="absolute bottom-0 left-0 w-full h-px bg-neutral-900 dark:bg-white scale-x-0 group-focus-within:scale-x-100 transition-transform duration-500 origin-left"></div>
                {errors.subject && <p className="text-red-500 text-xs mt-1 absolute top-full left-0">{errors.subject}</p>}
              </div>

              {/* Row 4: Message */}
              <div className="relative group">
                <div className="flex justify-between items-end mb-2 md:mb-4">
                  <Label
                    htmlFor="message"
                    className="text-xs tracking-[0.3em] font-light uppercase text-neutral-500 block"
                  >
                    Your Message
                  </Label>
                  <span className={`text-xs font-light ${formData.message.length > 0 && formData.message.length < 24 ? "text-red-500 font-medium" : "text-neutral-500"}`}>
                    {formData.message.length}/1000
                  </span>
                </div>
                <Textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  rows={6}
                  required
                  className="bg-transparent border-0 border-b-2 border-neutral-900/20 dark:border-white/20 rounded-none text-sm md:text-xl font-light focus:border-neutral-900 dark:focus:border-white focus:ring-0 transition-all resize-none px-0 dark:placeholder:text-gray-500"
                  placeholder="Enter your message"
                  maxLength={1000}
                />
                <div className="absolute bottom-0 left-0 w-full h-px bg-neutral-900 dark:bg-white scale-x-0 group-focus-within:scale-x-100 transition-transform duration-500 origin-left"></div>
                {errors.message && <p className="text-red-500 text-xs mt-1 absolute top-full left-0">{errors.message}</p>}
              </div>

              {/* Submit Button */}
              <div className="pt-4 md:pt-8">
                <Button
                  type="submit"
                  size="lg"
                  disabled={isSubmitting}
                  onClick={handleSubmit}
                  className="group relative bg-neutral-900 dark:bg-white text-white dark:text-black h-10 px-6 text-[0.6rem] tracking-[0.3em] font-light uppercase rounded-none border-0 hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-all duration-300 overflow-hidden md:h-16 md:px-16 md:text-xs"
                >
                  <span className="relative z-10 flex items-center gap-2 md:gap-4">
                    {isSubmitting ? "SENDING..." : "SUBMIT"}
                    <ArrowUpRight className="h-3 w-3 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform md:h-5 md:w-5" />
                  </span>
                  <div className="absolute inset-0 border-2 border-white scale-0 group-hover:scale-100 transition-transform duration-500"></div>
                </Button>
              </div>
            </div>
          </div>

          {/* Footer Social */}
          <div className="mt-16 md:mt-24 flex flex-col md:flex-row justify-between items-center gap-6 md:gap-8 border-t border-neutral-900/10 dark:border-neutral-100/10 pt-8 md:pt-12">
            <p className="text-sm text-neutral-500 tracking-wider">
              FOLLOW THE JOURNEY
            </p>
            <div className="flex gap-6 md:gap-12">
              <a
                href="https://www.instagram.com/hansyaeggyart"
                target="_blank"
                className="group flex items-center gap-2 text-sm tracking-wider hover:text-neutral-600 transition-colors"
              >
                <Circle className="h-2 w-2 fill-current" />
                <span>INSTAGRAM</span>
                <ArrowUpRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
              </a>
              <a
                href="https://www.youtube.com/@HansYaeggyArt"
                target="_blank"
                className="group flex items-center gap-2 text-sm tracking-wider hover:text-neutral-600 transition-colors"
              >
                <Circle className="h-2 w-2 fill-current" />
                <span>YOUTUBE</span>
                <ArrowUpRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
              </a>
              <a
                href="https://www.facebook.com/HansYaeggy"
                target="_blank"
                className="group flex items-center gap-2 text-sm tracking-wider hover:text-neutral-600 transition-colors"
              >
                <Circle className="h-2 w-2 fill-current" />
                <span>FACEBOOK</span>
                <ArrowUpRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
