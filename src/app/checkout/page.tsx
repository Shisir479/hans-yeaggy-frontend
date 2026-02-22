"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { User, MapPin, CreditCard, Smartphone, Loader2 } from "lucide-react";
import { useAppSelector, useAppDispatch } from "@/lib/redux/hooks";
import { clearCart } from "@/lib/redux/slices/cartSlice";
import { useCreateOrderMutation, useCreatePayPalOrderMutation, useCreateStripePaymentMutation } from "@/lib/redux/api/paymentApi";
import { toast } from "react-hot-toast";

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
    country: "",
    email: "",
    note: "",
  });

  const [createOrder, { isLoading: isCreatingOrder }] = useCreateOrderMutation();
  const [createPayPalOrder, { isLoading: isPayPalLoading }] = useCreatePayPalOrderMutation();
  const [createStripePayment, { isLoading: isStripeLoading }] = useCreateStripePaymentMutation();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePlaceOrder = async () => {
    if (!formData.firstName || !formData.lastName || !formData.phone || !formData.email || !formData.address || !formData.city || !formData.state || !formData.zip || !formData.country) {
      toast.error("Please fill in all required fields");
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
          product_guid: item.product_guid || item.id,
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
                    className="w-full border border-zinc-300 dark:border-zinc-700 bg-transparent px-4 py-3 text-sm focus:border-black dark:focus:border-white focus:outline-none focus:ring-0 transition-colors !rounded-none appearance-none shadow-none"
                    placeholder="Phone Number"
                  />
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
                <div>
                  <label className="block text-[10px] sm:text-xs font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-2">
                    DETAILED ADDRESS <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    className="w-full border border-zinc-300 dark:border-zinc-700 bg-transparent px-4 py-3 text-sm focus:border-black dark:focus:border-white focus:outline-none focus:ring-0 transition-colors !rounded-none appearance-none shadow-none"
                    placeholder="House, Road, Area"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[10px] sm:text-xs font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-2">
                      CITY <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleInputChange}
                      className="w-full border border-zinc-300 dark:border-zinc-700 bg-transparent px-4 py-3 text-sm focus:border-black dark:focus:border-white focus:outline-none focus:ring-0 transition-colors !rounded-none appearance-none shadow-none"
                      placeholder="City"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] sm:text-xs font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-2">
                      STATE <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="state"
                      value={formData.state}
                      onChange={handleInputChange}
                      className="w-full border border-zinc-300 dark:border-zinc-700 bg-transparent px-4 py-3 text-sm focus:border-black dark:focus:border-white focus:outline-none focus:ring-0 transition-colors !rounded-none appearance-none shadow-none"
                      placeholder="State"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] sm:text-xs font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-2">
                      ZIP CODE <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="zip"
                      value={formData.zip}
                      onChange={handleInputChange}
                      className="w-full border border-zinc-300 dark:border-zinc-700 bg-transparent px-4 py-3 text-sm focus:border-black dark:focus:border-white focus:outline-none focus:ring-0 transition-colors !rounded-none appearance-none shadow-none"
                      placeholder="Zip Code"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] sm:text-xs font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-2">
                      COUNTRY <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="country"
                      value={formData.country}
                      onChange={handleInputChange}
                      className="w-full border border-zinc-300 dark:border-zinc-700 bg-transparent px-4 py-3 text-sm focus:border-black dark:focus:border-white focus:outline-none focus:ring-0 transition-colors !rounded-none appearance-none shadow-none"
                      placeholder="Country"
                    />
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
                <button onClick={() => router.push('/cart')} className="text-xs tracking-wider text-zinc-500 hover:text-black dark:hover:text-white underline uppercase">Edit Cart</button>
              </div>

              <div className="space-y-4 mb-6 max-h-[300px] overflow-y-auto pr-2">
                {cart.map((item: any) => (
                  <div key={item._id} className="flex gap-4 items-center">
                    <div className="relative w-16 h-16 sm:w-20 sm:h-20 flex-shrink-0 bg-zinc-100 border border-zinc-200 dark:border-zinc-800">
                      <Image
                        src={item.image || "/placeholder.jpg"}
                        alt={item.productTitle || item.name || "Product"}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold truncate text-zinc-900 dark:text-zinc-100">{item.productTitle || item.name}</p>
                      <p className="text-xs text-zinc-500 mt-1">Qty: {item.quantity}</p>
                    </div>
                    <div className="text-sm font-bold">
                      ${((item.price || 0) * (item.quantity || 1)).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-zinc-100 dark:border-zinc-800 pt-4 space-y-3 pt-6">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-zinc-500">Subtotal</span>
                  <span className="font-medium">${orderTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-zinc-500">Shipping</span>
                  <span className="text-zinc-400 italic text-xs">Calculated at completion</span>
                </div>
                <div className="flex justify-between items-center text-lg font-bold mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                  <span>Total</span>
                  <span>${orderTotal.toFixed(2)}</span>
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
                  {(isCreatingOrder || isPayPalLoading || isStripeLoading) ? "Processing..." : "Complete Purchase"}
                </button>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Elements stripe={stripePromise}>
      <CheckoutContent />
    </Elements>
  );
}