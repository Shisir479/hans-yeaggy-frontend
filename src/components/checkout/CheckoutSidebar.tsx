"use client";

import { useState, Fragment, useEffect } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { X, CreditCard, Smartphone } from "lucide-react";
import { useAppSelector, useAppDispatch } from "@/lib/redux/hooks";
import { clearCart } from "@/lib/redux/slices/cartSlice";
import { useCreateOrderMutation, useCreatePayPalOrderMutation, useCreateStripePaymentMutation } from "@/lib/redux/api/paymentApi";
import { toast } from "react-hot-toast";

// Stripe Imports
import { loadStripe } from "@stripe/stripe-js";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { useRouter } from "next/navigation";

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
    country: "",
    email: "",
  });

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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePlaceOrder = async () => {
    // Basic validation
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.phone || !formData.address || !formData.city || !formData.state || !formData.zip || !formData.country) {
      toast.error("Please fill in all required fields");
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
          product_guid: item.product_guid || item.id, // Some providers need GUID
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
                  className="w-full border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm focus:border-black dark:focus:border-white focus:outline-none focus:ring-0 transition-colors !rounded-none appearance-none shadow-none"
                  placeholder="Phone Number"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-widest mb-2">
                DETAILED ADDRESS <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                className="w-full border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm focus:border-black dark:focus:border-white focus:outline-none focus:ring-0 transition-colors !rounded-none appearance-none shadow-none"
                placeholder="House, Road, Area"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-widest mb-2">
                  CITY <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  className="w-full border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm focus:border-black dark:focus:border-white focus:outline-none focus:ring-0 transition-colors !rounded-none appearance-none shadow-none"
                  placeholder="City"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-widest mb-2">
                  STATE <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleInputChange}
                  className="w-full border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm focus:border-black dark:focus:border-white focus:outline-none focus:ring-0 transition-colors !rounded-none appearance-none shadow-none"
                  placeholder="State (e.g. NY)"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-widest mb-2">
                  ZIP CODE <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="zip"
                  value={formData.zip}
                  onChange={handleInputChange}
                  className="w-full border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm focus:border-black dark:focus:border-white focus:outline-none focus:ring-0 transition-colors !rounded-none appearance-none shadow-none"
                  placeholder="Zip Code"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-widest mb-2">
                  COUNTRY <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="country"
                  value={formData.country}
                  onChange={handleInputChange}
                  className="w-full border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm focus:border-black dark:focus:border-white focus:outline-none focus:ring-0 transition-colors !rounded-none appearance-none shadow-none"
                  placeholder="Country (e.g. US)"
                />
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
      <div className="border-t border-zinc-100 dark:border-zinc-800 px-6 py-6 bg-zinc-50 dark:bg-zinc-900 border-t-solid">
        <div className="flex justify-between items-end mb-2">
          <p className="text-sm font-bold uppercase tracking-widest text-zinc-500">Total</p>
          <p className="text-2xl font-bold tracking-tight">${orderTotal.toFixed(2)}</p>
        </div>
        <p className="text-[10px] text-zinc-400 mb-6 uppercase tracking-wider">
          Shipping and taxes calculated at checkout.
        </p>

        <button
          onClick={handlePlaceOrder}
          disabled={isCreatingOrder || isPayPalLoading || isStripeLoading}
          className="w-full bg-black dark:bg-white text-white dark:text-black py-4 text-xs font-bold uppercase tracking-widest hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors !rounded-none flex justify-center items-center gap-2"
        >
          {isCreatingOrder
            ? "Creating Order..."
            : isPayPalLoading || isStripeLoading
              ? "Processing..."
              : "Complete Purchase"}
        </button>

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
