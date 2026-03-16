"use client";

import { useState, Fragment, useEffect, useMemo } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { useCreateOrderMutation, useCreatePayPalOrderMutation, useCreateStripePaymentMutation, useCalculateShippingMutation } from "@/lib/redux/api/paymentApi";
import { useGetAllCouponsQuery } from "@/lib/redux/api/couponApi";
import { toast } from "react-hot-toast";
import { Loader2, X, CreditCard, Smartphone } from "lucide-react";
import { Country, State } from "country-state-city";

// Stripe Imports
import { loadStripe } from "@stripe/stripe-js";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { useRouter } from "next/navigation";
import { useAppSelector, useAppDispatch } from "@/lib/redux/hooks";
import { clearCart } from "@/lib/redux/slices/cartSlice";

// Initialize Stripe (Replace with your Publishable Key)
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "pk_test_TYooMQauvdEDq54NiTphI7jx");

interface CheckoutSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

// ---------------------------------------------------------
// INNER FORM COMPONENT (Has access to useStripe)
// ---------------------------------------------------------
function CheckoutForm({ onClose }: { onClose: () => void }) {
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
  });
  const [phoneError, setPhoneError] = useState("");
  const [zipError, setZipError] = useState("");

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
  const adjustedShipping = isFreeShipping ? 0 : shippingResult?.totalShipping || 0;
  const finalTotal = Math.max(0, orderTotal + adjustedShipping - discountAmount);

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

          console.log("Triggering shipping calculation", {
            items: orderItems,
            shippingAddress: {
              addressLine1: formData.address,
              city: formData.city,
              state: formData.state,
              postalCode: formData.zip,
              country: formData.country,
            }
          });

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

          console.log("Shipping calculation response:", res);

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
  // finalTotal is now calculated above with useMemo

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    if (name === "phone") {
      const cleaned = value.replace(/\D/g, "");
      if (cleaned.length > 0 && cleaned.length < 10) {
        setPhoneError("Phone must be 10 digits");
      } else if (cleaned.length > 11) {
        setPhoneError("Phone is too long");
      } else {
        setPhoneError("");
      }
    }

    if (name === "zip") {
      const cleaned = value.replace(/\s/g, "");
      const isZip = /^\d{5}(-\d{4})?$/.test(cleaned);
      if (cleaned.length > 0 && !isZip) {
        setZipError("Enter valid 5-digit Zip");
      } else {
        setZipError("");
      }
    }

    setFormData({ ...formData, [name]: value });
  };

  const handlePlaceOrder = async () => {
    // Basic validation
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.phone || !formData.address || !formData.city || !formData.state || !formData.zip || !formData.country) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (phoneError || zipError) {
      toast.error(phoneError || zipError);
      return;
    }

    try {
      // 1. Create Order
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

      // Determine Order Type (Mixed Logic)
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

      // 2. Process Payment
      if (paymentMethod === "paypal") {
        const response = await createPayPalOrder({ orderId }).unwrap();
        const approveLink = response.data.links.find((link: any) => link.rel === "approve" || link.rel === "payer-action");
        if (approveLink) window.location.href = approveLink.href;
      } else {
        // Stripe Logic
        if (!stripe || !elements) return;

        // Get Client Secret
        const paymentResponse = await createStripePayment({ orderId }).unwrap();
        const { clientSecret } = paymentResponse.data;

        // Confirm Card Payment
        const cardElement = elements.getElement(CardElement);
        if (!cardElement) return;

        const result = await stripe.confirmCardPayment(clientSecret, {
          payment_method: {
            card: cardElement,
            billing_details: {
              name: `${formData.firstName} ${formData.lastName}`,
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
          console.error("Payment Error:", result.error);
        } else if (result.paymentIntent.status === "succeeded") {
          toast.success("Payment Successful & Order Placed!");
          dispatch(clearCart());
          onClose();
          router.push(`/checkout/success?token=${result.paymentIntent.id}`);
        }
      }
    } catch (error: any) {
      console.error("Order Error:", error);
      toast.error(error?.data?.message || "Failed to place order");
    }
  };

  return (
    <div className="flex h-full flex-col bg-white dark:bg-zinc-950 shadow-2xl text-zinc-900 dark:text-zinc-100 font-sans">
      <div className="flex-1 overflow-y-auto px-6 py-8 min-h-[400px]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-6 mb-8">
          <Dialog.Title className="text-xl font-bold tracking-wider uppercase">
            Instant Checkout
          </Dialog.Title>
          <button
            type="button"
            className="text-zinc-400 hover:text-black dark:hover:text-white transition-colors"
            onClick={onClose}
          >
            <span className="sr-only">Close panel</span>
            <X className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-8">
          {/* Shipping Details Form */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-2">
              <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-500">Shipping Information</h3>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-widest mb-2">
                  FIRST NAME <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  className="w-full border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm focus:border-black dark:focus:border-white focus:outline-none focus:ring-0 transition-colors !rounded-none appearance-none shadow-none"
                  placeholder="First Name"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-widest mb-2">
                  LAST NAME <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  className="w-full border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm focus:border-black dark:focus:border-white focus:outline-none focus:ring-0 transition-colors !rounded-none appearance-none shadow-none"
                  placeholder="Last Name"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-widest mb-2">
                  EMAIL <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm focus:border-black dark:focus:border-white focus:outline-none focus:ring-0 transition-colors !rounded-none appearance-none shadow-none"
                  placeholder="Email Address"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-widest mb-2">
                  PHONE <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className={`w-full border ${phoneError ? 'border-red-500' : 'border-zinc-300 dark:border-zinc-700'} bg-transparent px-3 py-2 text-sm focus:border-black dark:focus:border-white focus:outline-none focus:ring-0 transition-colors !rounded-none appearance-none shadow-none`}
                  placeholder="123-456-7890"
                />
                {phoneError && <p className="text-[9px] text-red-500 mt-1 font-bold">{phoneError}</p>}
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-widest mb-2">
                COUNTRY <span className="text-red-500">*</span>
              </label>
              <select
                name="country"
                value={formData.country}
                disabled
                className="w-full border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-3 py-2 text-sm focus:outline-none !rounded-none appearance-none shadow-none font-medium cursor-not-allowed opacity-70"
              >
                <option value="US">United States (USA Only)</option>
              </select>
              <p className="text-[9px] text-zinc-400 mt-1 uppercase tracking-widest">We ship within USA only</p>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-widest mb-2">
                STREET ADDRESS <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                className="w-full border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm focus:border-black dark:focus:border-white focus:outline-none focus:ring-0 transition-colors !rounded-none appearance-none shadow-none"
                placeholder="House number and street name"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-widest mb-2">
                  TOWN / CITY <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  className="w-full border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm focus:border-black dark:focus:border-white focus:outline-none focus:ring-0 transition-colors !rounded-none appearance-none shadow-none"
                  placeholder="Town / City"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-widest mb-2">
                  STATE <span className="text-red-500">*</span>
                </label>
                <select
                  name="state"
                  value={formData.state}
                  onChange={(e) => {
                    setFormData((prev) => ({ ...prev, state: e.target.value }));
                  }}
                  className="w-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-sm focus:border-black dark:focus:border-white focus:outline-none focus:ring-0 transition-colors !rounded-none appearance-none shadow-none font-medium"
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
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-widest mb-2">
                  POSTCODE / ZIP <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="zip"
                  value={formData.zip}
                  onChange={handleInputChange}
                  className={`w-full border ${zipError ? 'border-red-500' : 'border-zinc-300 dark:border-zinc-700'} bg-transparent px-3 py-2 text-sm focus:border-black dark:focus:border-white focus:outline-none focus:ring-0 transition-colors !rounded-none appearance-none shadow-none`}
                  placeholder="90210"
                />
                {zipError && <p className="text-[9px] text-red-500 mt-1 font-bold">{zipError}</p>}
              </div>
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-2">
              <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-500">Payment Option</h3>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-widest mb-2">
                SELECT METHOD <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-3 text-sm focus:border-black dark:focus:border-white focus:outline-none focus:ring-0 transition-colors !rounded-none appearance-none shadow-none bg-white dark:bg-zinc-950 font-bold"
                >
                  <option value="card" className="font-sans">Card Payment (Stripe)</option>
                  <option value="paypal" className="font-sans">PayPal Payment</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-zinc-500">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Details */}
          {paymentMethod === "card" && (
            <div className="space-y-4 animate-in fade-in slide-in-from-top-4 duration-300">
              <label className="block text-[10px] font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-widest mb-2">
                CARD DETAILS <span className="text-red-500">*</span>
              </label>
              <div className="border border-zinc-300 dark:border-zinc-700 p-3 bg-zinc-50 dark:bg-zinc-800/50">
                <CardElement
                  options={{
                    style: {
                      base: {
                        fontSize: "14px",
                        color: "#18181b",
                        fontFamily: "ui-sans-serif, system-ui, sans-serif",
                        "::placeholder": { color: "#a1a1aa" },
                        iconColor: "#18181b",
                      },
                      invalid: { color: "#ef4444" },
                    },
                    hidePostalCode: true,
                  }}
                />
              </div>
            </div>
          )}

          {paymentMethod === "paypal" && (
            <div className="space-y-4 animate-in fade-in slide-in-from-top-4 duration-300">
              <label className="block text-[10px] font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-widest mb-2">
                PAYPAL SECURE CHECKOUT
              </label>
              <div className="p-4 bg-blue-50/50 dark:bg-zinc-800 border border-[#0070BA] text-zinc-600 dark:text-zinc-300 text-sm flex gap-3 items-center">
                <Smartphone className="w-5 h-5 text-[#0070BA]" />
                You will be redirected to PayPal to securely complete your payment.
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer / Total */}
      <div className="border-t border-zinc-100 dark:border-zinc-800 px-6 py-4 bg-zinc-50 dark:bg-zinc-900 border-t-solid space-y-3">
        <div className="flex justify-between items-center text-xs">
          <span className="text-zinc-500 uppercase tracking-widest font-bold">Subtotal</span>
          <span className="font-bold">${orderTotal.toFixed(2)}</span>
        </div>

        <div className="flex justify-between items-center text-xs">
          <span className="text-zinc-500 uppercase tracking-widest font-bold">Shipping</span>
          {isCalculatingShipping ? (
            <Loader2 className="h-4 w-4 animate-spin text-zinc-400" />
          ) : shippingResult ? (
            <span className={`font-bold ${totalShipping > 0 ? "text-green-600" : "text-zinc-900 dark:text-zinc-100"}`}>
              {totalShipping > 0 ? `$${totalShipping.toFixed(2)}` : "Free"}
            </span>
          ) : (
            <span className="text-zinc-400 italic font-medium">Enter address to calculate</span>
          )}
        </div>

        {/* Applied Coupon Info */}
        {appliedCoupon && (
          <div className="flex justify-between items-center text-xs text-green-600 font-bold">
            <span className="uppercase tracking-widest">Discount ({appliedCoupon.code})</span>
            <span>-${discountAmount.toFixed(2)}</span>
          </div>
        )}

        {isFreeShipping && (
          <div className="flex justify-between items-center text-xs text-green-600 font-bold italic">
            <span className="uppercase tracking-widest">Coupon Perk</span>
            <span>Free Shipping Applied</span>
          </div>
        )}

        {/* Coupon Input UI */}
        <div className="pt-2">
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



        <div className="flex justify-between items-end border-t border-zinc-200 dark:border-zinc-800 pt-3 mt-1">
          <span className="text-xs font-bold uppercase tracking-[0.2em]">Total Amount</span>
          <span className="text-2xl font-bold tracking-tight">${finalTotal.toFixed(2)}</span>
        </div>

        <button
          onClick={handlePlaceOrder}
          disabled={isCreatingOrder || isStripeLoading || isPayPalLoading || isCalculatingShipping}
          className="w-full bg-black dark:bg-white text-white dark:text-black py-4 mt-6 text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:bg-zinc-300 dark:disabled:bg-zinc-800 disabled:cursor-not-allowed transition-all shadow-xl"
        >
          {isCreatingOrder || isStripeLoading || isPayPalLoading ? (
            <div className="flex items-center justify-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Processing...</span>
            </div>
          ) : (
            `Place Order • $${finalTotal.toFixed(2)}`
          )}
        </button>
      </div>
      <div className="mt-4 text-center">
        <button
          type="button"
          className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-black dark:hover:text-white transition-colors underline underline-offset-4"
          onClick={onClose}
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------
// MAIN EXPORT (Wrapper)
// ---------------------------------------------------------
export default function CheckoutSidebar({ isOpen, onClose }: CheckoutSidebarProps) {
  return (
    <Transition.Root show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-in-out duration-500"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in-out duration-500"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden">
            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full">
              <Transition.Child
                as={Fragment}
                enter="transform transition ease-in-out duration-500"
                enterFrom="translate-x-full"
                enterTo="translate-x-0"
                leave="transform transition ease-in-out duration-500"
                leaveFrom="translate-x-0"
                leaveTo="translate-x-full"
              >
                <div className="pointer-events-auto w-screen max-w-sm">
                  {/* Stripe Elements Provider Wrapper */}
                  <Elements stripe={stripePromise}>
                    <CheckoutForm onClose={onClose} />
                  </Elements>
                </div>
              </Transition.Child>
            </div>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
}
