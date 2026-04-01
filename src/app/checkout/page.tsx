"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { User, MapPin, CreditCard, Smartphone, Loader2, Minus, Plus, Trash2 } from "lucide-react";
import { useAppSelector, useAppDispatch } from "@/lib/redux/hooks";
import { clearCart, removeFromCart, updateQuantity } from "@/lib/redux/slices/cartSlice";
import { useCreateOrderMutation, useCreatePayPalOrderMutation, useCreateStripePaymentMutation, useCalculateShippingMutation } from "@/lib/redux/api/paymentApi";
import { useGetAllCouponsQuery } from "@/lib/redux/api/couponApi";
import { toast } from "react-hot-toast";
import { Country, State } from "country-state-city";

// Stripe Imports
import { loadStripe } from "@stripe/stripe-js";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "pk_test_TYooMQauvdEDq54NiTphI7jx");

function CheckoutContent() {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();

  const { user } = useAppSelector((state) => state.auth);
  const cart = useAppSelector((state) => state.cart.items);
  const dispatch = useAppDispatch();
  const orderTotal = cart.reduce((t: number, i: any) => t + i.quantity * i.price, 0);

  const [paymentMethod, setPaymentMethod] = useState("card");
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zip: "",
    country: "US",
    email: "",
    note: "",
  });
  const [phoneError, setPhoneError] = useState("");
  const [zipError, setZipError] = useState("");

  const [createOrder, { isLoading: isCreatingOrder }] = useCreateOrderMutation();
  const [createPayPalOrder, { isLoading: isPayPalLoading }] = useCreatePayPalOrderMutation();
  const [createStripePayment, { isLoading: isStripeLoading }] = useCreateStripePaymentMutation();
  const [calculateShipping, { isLoading: isCalculatingShipping }] = useCalculateShippingMutation();
  const [shippingResult, setShippingResult] = useState<any>(null);

  // Coupon Logic
  const { data: couponsData } = useGetAllCouponsQuery();
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [couponError, setCouponError] = useState("");

  const handleApplyCoupon = () => {
    if (!couponCode) return;
    setCouponError("");

    const coupon = couponsData?.data?.find(c => c.code.toLowerCase() === couponCode.trim().toLowerCase());

    if (!coupon) {
      setCouponError("Invalid coupon code");
      setAppliedCoupon(null);
      return;
    }

    const now = new Date();
    if (new Date(coupon.expireDate) < now) {
      setCouponError("Coupon has expired");
      setAppliedCoupon(null);
      return;
    }

    if (orderTotal < coupon.minimumPurchaseAmount) {
      setCouponError(`Minimum purchase of $${coupon.minimumPurchaseAmount} required`);
      setAppliedCoupon(null);
      return;
    }

    setAppliedCoupon(coupon);
    toast.success("Coupon applied!");
  };

  const discountAmount = useMemo(() => {
    if (!appliedCoupon) return 0;
    if (appliedCoupon.type === "fixed") return appliedCoupon.discountAmount;
    if (appliedCoupon.type === "percentage") return (orderTotal * appliedCoupon.discountAmount) / 100;
    return 0;
  }, [appliedCoupon, orderTotal]);

  const isFreeShipping = appliedCoupon?.type === "free-shipping";

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        firstName: prev.firstName || user.firstName || "",
        lastName: prev.lastName || user.lastName || "",
        email: prev.email || user.email || "",
      }));
    }
  }, [user]);

  useEffect(() => {
    const triggerShippingCalc = async () => {
      if (formData.country && formData.zip && formData.address && cart.length > 0) {
        try {
          const orderItems = cart.map((item: any) => ({
            productType: item.productType || "artsy",
            quantity: item.quantity,
            specifications: {
              sku: item.sku,
              product_guid: (item.product_guid && typeof item.product_guid === 'string' && item.product_guid.includes('-')) ? item.product_guid : undefined,
              variant_id: item.variant_id || item.selectedOptions?.variant_id,
              external_variant_id: item.external_variant_id || item.selectedOptions?.external_variant_id,
            }
          }));

          const res = await calculateShipping({
            items: orderItems,
            shippingAddress: {
              addressLine1: formData.address,
              city: formData.city,
              state: formData.state,
              postalCode: formData.zip,
              country: formData.country,
            }
          }).unwrap();
          if (res.success) {
            setShippingResult(res.data);
          }
        } catch (err) {
          console.error("Shipping calc error", err);
        }
      }
    };

    const debounce = setTimeout(triggerShippingCalc, 1000);
    return () => clearTimeout(debounce);
  }, [formData.country, formData.state, formData.city, formData.zip, formData.address, cart, calculateShipping]);

  const totalShipping = shippingResult?.totalShipping || 0;
  const adjustedShipping = isFreeShipping ? 0 : totalShipping;
  const finalTotal = Math.max(0, orderTotal + adjustedShipping - discountAmount);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    if (name === "phone") {
      // Basic US phone validation: digits only, must be 10 or 11 (with country code)
      const cleaned = value.replace(/\D/g, "");
      if (cleaned.length > 0 && cleaned.length < 10) {
        setPhoneError("Phone must be at least 10 digits");
      } else if (cleaned.length > 11) {
        setPhoneError("Phone is too long for US numbers");
      } else {
        setPhoneError("");
      }
    }

    if (name === "zip") {
      // US Zip validation: Exactly 5 digits or 5+4 digits
      const cleaned = value.replace(/\s/g, "");
      const isZip = /^\d{5}(-\d{4})?$/.test(cleaned);
      if (cleaned.length > 0 && !isZip) {
        setZipError("Please enter a valid US Zip (5 digits)");
      } else {
        setZipError("");
      }
    }

    setFormData({ ...formData, [name]: value });
  };

  const handleRemove = (id: string) => {
    dispatch(removeFromCart(id));
  };

  const handleQuantityChange = (id: string, delta: number) => {
    const item = cart.find((i: any) => i._id === id);
    if (!item) return;
    const newQty = (item.quantity || 1) + delta;
    if (newQty < 1) return;
    dispatch(updateQuantity({ id, quantity: newQty }));
  };

  const handlePlaceOrder = async () => {
    if (!formData.firstName || !formData.lastName || !formData.phone || !formData.email || !formData.address || !formData.city || !formData.state || !formData.zip || !formData.country) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (phoneError || zipError) {
      toast.error(phoneError || zipError);
      return;
    }

    if (formData.country !== "US") {
      toast.error("We only ship to United States");
      return;
    }

    try {
      const orderItems = cart.map((item: any) => ({
        productId: item._id,
        productType: item.productType || "artsy",
        name: item.name || item.productTitle || "Product",
        quantity: item.quantity,
        unitPrice: item.price,
        totalPrice: item.price * item.quantity,
        specifications: {
          ...(item.selectedOptions || {}),
          sku: item.sku,
          product_guid: (item.product_guid && typeof item.product_guid === 'string' && item.product_guid.includes('-')) ? item.product_guid : undefined,
          image: item.image || item.imageUrl,
          template: item.template,
          files: item.files || item.selectedOptions?.files,
          variant_id: item.variant_id || item.selectedOptions?.variant_id,
          external_variant_id: item.external_variant_id || item.selectedOptions?.external_variant_id,
          variantDetails: item.variantDetails || [],
        },
      }));

      const uniqueTypes = new Set(orderItems.map((item: any) => item.productType || "artsy"));
      const orderType = uniqueTypes.size > 1 ? "mixed" : (orderItems.length > 0 ? (orderItems[0].productType || "artsy") : "artsy");

      const orderPayload = {
        orderType,
        items: orderItems,
        shippingAddress: {
          fullName: `${formData.firstName} ${formData.lastName}`,
          addressLine1: formData.address,
          city: formData.city,
          state: formData.state,
          postalCode: formData.zip,
          country: formData.country,
          phone: formData.phone,
          email: formData.email,
        },
        couponCode: appliedCoupon?.code,
      };

      const orderResponse = await createOrder(orderPayload).unwrap();
      const { orderId } = orderResponse.data;

      if (paymentMethod === "paypal") {
        const response = await createPayPalOrder({ orderId }).unwrap();
        const approveLink = response.data.links.find((link: any) => link.rel === "approve" || link.rel === "payer-action");
        if (approveLink) window.location.href = approveLink.href;
      } else {
        if (!stripe || !elements) return;

        const paymentResponse = await createStripePayment({ orderId }).unwrap();
        const { clientSecret } = paymentResponse.data;

        const cardElement = elements.getElement(CardElement);
        if (!cardElement) return;

        const result = await stripe.confirmCardPayment(clientSecret, {
          payment_method: {
            card: cardElement,
            billing_details: {
              name: `${formData.firstName} ${formData.lastName}`,
              email: formData.email,
              address: {
                line1: formData.address,
                city: formData.city,
                state: formData.state,
                postal_code: formData.zip,
                country: formData.country
              },
            },
          },
        });

        if (result.error) {
          toast.error(result.error.message || "Payment Failed");
        } else if (result.paymentIntent.status === "succeeded") {
          toast.success("Payment Successful & Order Placed!");
          dispatch(clearCart());
          router.push(`/checkout/success?token=${result.paymentIntent.id}`);
        }
      }
    } catch (error: any) {
      console.error("Order Error:", error);
      toast.error(error?.data?.message || "Failed to place order");
    }
  };

  useEffect(() => {
    if (cart.length === 0) {
      router.push("/gallery");
    }
  }, [cart.length, router]);



  if (cart.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="animate-spin w-8 h-8 text-black" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">

          {/* Left Column: Forms */}
          <div className="lg:col-span-7 space-y-8">

            {/* Guest Login Suggestion */}
            {!user && (
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 px-6 mb-6 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-none bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
                    <User className="h-5 w-5 text-zinc-500" />
                  </div>
                  <div>
                    <p className="text-sm font-bold">Have an account?</p>
                    <p className="text-xs text-zinc-500">Log in for a faster checkout experience.</p>
                  </div>
                </div>
                <button
                  onClick={() => router.push(`/login?redirect=/checkout`)}
                  className="px-4 py-2 border border-black dark:border-white text-[10px] font-bold uppercase tracking-widest hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all"
                >
                  Login
                </button>
              </div>
            )}

            {/* Contact Information */}
            <div className="bg-white dark:bg-zinc-900 shadow-sm border border-zinc-200 dark:border-zinc-800 p-6 md:p-8 rounded-none">
              <div className="flex items-center gap-2 mb-6 border-b border-zinc-100 dark:border-zinc-800 pb-4">
                <User className="h-5 w-5 text-zinc-500" />
                <h2 className="text-lg font-bold">Contact Information</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] sm:text-xs font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-2">
                    FIRST NAME <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    className="w-full border border-zinc-300 dark:border-zinc-700 bg-transparent px-4 py-3 text-sm focus:border-black dark:focus:border-white focus:outline-none focus:ring-0 transition-colors !rounded-none appearance-none shadow-none"
                    placeholder="First Name"
                  />
                </div>
                <div>
                  <label className="block text-[10px] sm:text-xs font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-2">
                    LAST NAME <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    className="w-full border border-zinc-300 dark:border-zinc-700 bg-transparent px-4 py-3 text-sm focus:border-black dark:focus:border-white focus:outline-none focus:ring-0 transition-colors !rounded-none appearance-none shadow-none"
                    placeholder="Last Name"
                  />
                </div>
                <div>
                  <label className="block text-[10px] sm:text-xs font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-2">
                    EMAIL <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full border border-zinc-300 dark:border-zinc-700 bg-transparent px-4 py-3 text-sm focus:border-black dark:focus:border-white focus:outline-none focus:ring-0 transition-colors !rounded-none appearance-none shadow-none"
                    placeholder="Email Address"
                  />
                </div>
                <div>
                  <label className="block text-[10px] sm:text-xs font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-2">
                    PHONE <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className={`w-full border ${phoneError ? 'border-red-500' : 'border-zinc-300 dark:border-zinc-700'} bg-transparent px-4 py-3 text-sm focus:border-black dark:focus:border-white focus:outline-none focus:ring-0 transition-colors !rounded-none appearance-none shadow-none`}
                    placeholder="Phone Number (e.g. 123-456-7890)"
                  />
                  {phoneError && <p className="text-[10px] text-red-500 mt-1 font-bold">{phoneError}</p>}
                </div>
              </div>
            </div>

            {/* Shipping Address */}
            <div className="bg-white dark:bg-zinc-900 shadow-sm border border-zinc-200 dark:border-zinc-800 p-6 md:p-8 rounded-none">
              <div className="flex items-center gap-2 mb-6 border-b border-zinc-100 dark:border-zinc-800 pb-4">
                <MapPin className="h-5 w-5 text-zinc-500" />
                <h2 className="text-lg font-bold">Shipping Address</h2>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="block text-[10px] sm:text-xs font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-2">
                      COUNTRY <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="country"
                      value={formData.country}
                      disabled
                      className="w-full border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-4 py-3 text-sm focus:outline-none !rounded-none appearance-none shadow-none font-medium cursor-not-allowed opacity-70"
                    >
                      <option value="US">United States (USA Only)</option>
                    </select>
                    <p className="text-[9px] text-zinc-400 mt-1 uppercase tracking-widest">Currently shipping to USA only</p>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[10px] sm:text-xs font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-2">
                      STREET ADDRESS <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      className="w-full border border-zinc-300 dark:border-zinc-700 bg-transparent px-4 py-3 text-sm focus:border-black dark:focus:border-white focus:outline-none focus:ring-0 transition-colors !rounded-none appearance-none shadow-none"
                      placeholder="House number and street name"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] sm:text-xs font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-2">
                      TOWN / CITY <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleInputChange}
                      className="w-full border border-zinc-300 dark:border-zinc-700 bg-transparent px-4 py-3 text-sm focus:border-black dark:focus:border-white focus:outline-none focus:ring-0 transition-colors !rounded-none appearance-none shadow-none"
                      placeholder="Town / City"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] sm:text-xs font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-2">
                      STATE / PROVINCE <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="state"
                      value={formData.state}
                      onChange={handleInputChange}
                      className="w-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-4 py-3 text-sm focus:border-black dark:focus:border-white focus:outline-none focus:ring-0 transition-colors !rounded-none appearance-none shadow-none font-medium"
                    >
                      <option value="">Select State</option>
                      {formData.country &&
                        State.getStatesOfCountry(formData.country).map((s) => (
                          <option key={s.isoCode} value={s.isoCode}>
                            {s.name}
                          </option>
                        ))}
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[10px] sm:text-xs font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-2">
                      POSTCODE / ZIP <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="zip"
                      value={formData.zip}
                      onChange={handleInputChange}
                      className={`w-full border ${zipError ? 'border-red-500' : 'border-zinc-300 dark:border-zinc-700'} bg-transparent px-4 py-3 text-sm focus:border-black dark:focus:border-white focus:outline-none focus:ring-0 transition-colors !rounded-none appearance-none shadow-none`}
                      placeholder="90210"
                    />
                    {zipError && <p className="text-[10px] text-red-500 mt-1 font-bold">{zipError}</p>}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] sm:text-xs font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-2">
                    ORDER NOTES
                  </label>
                  <textarea
                    name="note"
                    value={formData.note}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full border border-zinc-300 dark:border-zinc-700 bg-transparent px-4 py-3 text-sm focus:border-black dark:focus:border-white focus:outline-none focus:ring-0 transition-colors resize-none !rounded-none appearance-none shadow-none"
                    placeholder="Special instructions (optional)"
                  />
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Order Summary & Payment */}
          <div className="lg:col-span-5 space-y-6">

            {/* Order Summary */}
            <div className="bg-white dark:bg-zinc-900 shadow-sm border border-zinc-200 dark:border-zinc-800 p-6 rounded-none sticky top-24">
              <div className="flex justify-between items-center mb-6 border-b border-zinc-100 dark:border-zinc-800 pb-4">
                <h2 className="text-lg font-bold">Order Summary</h2>
              </div>

              <div className="space-y-4 mb-6 max-h-[300px] overflow-y-auto pr-2">
                {cart.map((item: any) => (
                  <div key={item._id} className="flex gap-4 py-4 border-b border-zinc-100 dark:border-zinc-800 last:border-0">
                    <div className="relative w-20 h-20 flex-shrink-0 bg-zinc-100 border border-zinc-200 dark:border-zinc-800">
                      <Image
                        src={item.image || "/placeholder.jpg"}
                        alt={item.productTitle || item.name || "Product"}
                        fill
                        className="object-cover"
                      />
                    </div>

                    <div className="flex-1 flex justify-between">
                      {/* Left Side: Title & Remove Button */}
                      <div className="flex flex-col justify-between">
                        <div>
                          <p className="text-sm font-bold truncate text-zinc-900 dark:text-zinc-100 mb-1">{item.productTitle || item.name}</p>

                          {item.variantDetails && item.variantDetails.length > 0 ? (
                            <ul className="text-[10px] text-zinc-500 dark:text-zinc-400 space-y-0.5 leading-relaxed">
                              {item.variantDetails.map((detail: any, idx: number) => (
                                <li key={idx}>
                                  <span className="font-bold text-zinc-700 dark:text-zinc-300">{detail.label}:</span> {detail.value}
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="text-[10px] font-medium tracking-widest text-zinc-500 uppercase">
                              {item.variant || "Original Piece"}
                            </p>
                          )}
                        </div>

                        {/* Remove button (Bottom Left) */}
                        <button
                          onClick={() => handleRemove(item._id)}
                          className="text-zinc-400 hover:text-red-500 transition-colors p-1 -ml-1 w-fit mt-2"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      {/* Right Side: Price & Quantity Controls */}
                      <div className="flex flex-col justify-between items-end">
                        <div className="text-sm font-bold pt-1">
                          ${((item.price || 0) * (item.quantity || 1)).toFixed(2)}
                        </div>

                        {/* Quantity Controls (Bottom Right) */}
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleQuantityChange(item._id, -1)}
                            disabled={(item.quantity || 1) <= 1}
                            className="flex items-center justify-center w-5 h-5 border border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:border-black dark:hover:border-white transition-all disabled:opacity-30"
                          >
                            <Minus className="h-3 w-3" />
                          </button>

                          <span className="w-4 text-center text-xs font-bold text-zinc-900 dark:text-white">
                            {item.quantity || 1}
                          </span>

                          <button
                            onClick={() => handleQuantityChange(item._id, +1)}
                            className="flex items-center justify-center w-5 h-5 border border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:border-black dark:hover:border-white transition-all"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-zinc-100 dark:border-zinc-800 pt-4 space-y-3 pt-6">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-zinc-500">Subtotal</span>
                  <span className="font-medium">${orderTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-sm font-medium">
                  <span className="text-zinc-500">Shipping</span>
                  {isCalculatingShipping ? (
                    <Loader2 className="h-4 w-4 animate-spin text-zinc-400" />
                  ) : shippingResult ? (
                    <span className={isFreeShipping ? "text-green-500 italic text-xs" : "text-zinc-900 dark:text-zinc-100"}>
                      {isFreeShipping ? "Free" : `$${totalShipping.toFixed(2)}`}
                    </span>
                  ) : (
                    <span className="text-zinc-400 italic text-xs">Enter address to calculate</span>
                  )}
                </div>

                {appliedCoupon && (
                  <div className="flex justify-between items-center text-sm text-green-600 font-bold">
                    <span className="uppercase tracking-widest text-[10px]">Discount ({appliedCoupon.code})</span>
                    <span>-${discountAmount.toFixed(2)}</span>
                  </div>
                )}

                {/* Coupon Input Area */}
                <div className="pt-4 pb-2 border-t border-zinc-100 dark:border-zinc-800 mt-4">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-2">Have a coupon?</p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Coupon Code"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="flex-1 border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-[10px] focus:outline-none !rounded-none uppercase tracking-widest"
                    />
                    <button
                      onClick={handleApplyCoupon}
                      className="bg-black dark:bg-zinc-100 text-white dark:text-black px-4 py-2 text-[8px] font-bold uppercase tracking-widest hover:opacity-80 transition-opacity"
                    >
                      Apply
                    </button>
                  </div>
                  {couponError && <p className="text-[9px] text-red-500 mt-1 font-bold">{couponError}</p>}
                </div>

                <div className="flex justify-between items-center text-lg font-bold mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                  <span>Total Amount</span>
                  <span>${finalTotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Payment Methods */}
              <div className="mt-8">
                <h3 className="text-sm font-bold mb-4">Payment Method</h3>
                <div className="space-y-3">
                  <button
                    onClick={() => setPaymentMethod("card")}
                    className={`w-full flex items-center gap-3 p-4 border transition-colors ${paymentMethod === "card"
                      ? "border-black dark:border-white bg-zinc-50 dark:bg-zinc-800"
                      : "border-zinc-200 dark:border-zinc-800 hover:border-black dark:hover:border-white"
                      }`}
                  >
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${paymentMethod === 'card' ? 'border-black dark:border-white' : 'border-zinc-300'}`}>
                      {paymentMethod === 'card' && <div className="w-2 h-2 rounded-full bg-black dark:bg-white" />}
                    </div>
                    <CreditCard className="w-5 h-5 text-zinc-500" />
                    <div className="text-left flex-1">
                      <p className="text-sm font-bold">Card Payment</p>
                      <p className="text-xs text-zinc-500">Pay securely with Stripe</p>
                    </div>
                  </button>

                  <button
                    onClick={() => setPaymentMethod("paypal")}
                    className={`w-full flex items-center gap-3 p-4 border transition-colors ${paymentMethod === "paypal"
                      ? "border-[#0070BA] bg-blue-50/50 dark:bg-zinc-800"
                      : "border-zinc-200 dark:border-zinc-800 hover:border-[#0070BA]"
                      }`}
                  >
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${paymentMethod === 'paypal' ? 'border-[#0070BA]' : 'border-zinc-300'}`}>
                      {paymentMethod === 'paypal' && <div className="w-2 h-2 rounded-full bg-[#0070BA]" />}
                    </div>
                    <Smartphone className="w-5 h-5 text-zinc-500" />
                    <div className="text-left flex-1">
                      <p className="text-sm font-bold">PayPal</p>
                      <p className="text-xs text-zinc-500">Pay using your PayPal account</p>
                    </div>
                  </button>
                </div>

                {/* Stripe Elements UI */}
                {paymentMethod === "card" && (
                  <div className="mt-4 p-4 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50">
                    <CardElement
                      options={{
                        style: {
                          base: {
                            fontSize: "14px",
                            color: "#18181b",
                            fontFamily: "ui-sans-serif, system-ui, sans-serif",
                            "::placeholder": { color: "#a1a1aa" },
                          },
                          invalid: { color: "#ef4444" },
                        },
                        hidePostalCode: true,
                      }}
                    />
                  </div>
                )}
              </div>

              <div className="mt-8">
                <button
                  onClick={handlePlaceOrder}
                  disabled={isCreatingOrder || isPayPalLoading || isStripeLoading}
                  className="w-full bg-black dark:bg-white text-white dark:text-black py-4 text-sm font-bold uppercase tracking-wider hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors flex items-center justify-center gap-2"
                >
                  {(isCreatingOrder || isPayPalLoading || isStripeLoading) && <Loader2 className="animate-spin w-4 h-4" />}
                  {(isCreatingOrder || isPayPalLoading || isStripeLoading) ? "Processing..." : `Place Order • $${finalTotal.toFixed(2)}`}
                </button>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div >
  );
}

export default function CheckoutPage() {
  return (
    <Elements stripe={stripePromise}>
      <CheckoutContent />
    </Elements>
  );
}