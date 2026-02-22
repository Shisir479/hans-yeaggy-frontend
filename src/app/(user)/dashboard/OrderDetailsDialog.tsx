import React from "react";
import { format } from "date-fns";
import { X, MapPin, Package, Clock, User, Phone, CheckCircle2 } from "lucide-react";
import { useGetMyOrderByIdQuery } from "@/lib/redux/api/paymentApi";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export function OrderDetailsDialog({
    orderId,
    isOpen,
    onClose,
}: {
    orderId: string | null;
    isOpen: boolean;
    onClose: () => void;
}) {
    const { data: response, isLoading, error } = useGetMyOrderByIdQuery(orderId ?? "", {
        skip: !orderId,
    });

    if (!orderId) return null;

    const data = response?.data;
    const order = data?.order;
    const providerOrders = data?.providerOrders;

    const getStatusColor = (status: string) => {
        switch (status?.toLowerCase()) {
            case "completed":
            case "paid":
                return "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 border-green-200 dark:border-green-800";
            case "processing":
                return "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800";
            case "pending":
            case "pending_payment":
                return "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800";
            case "cancelled":
                return "bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800";
            default:
                return "bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-300 border-gray-200 dark:border-gray-700";
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="fixed top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] sm:max-w-[700px] w-full max-w-[95vw] max-h-[90vh] sm:max-h-[85vh] overflow-y-auto rounded-none dark:bg-zinc-900 dark:border-zinc-800 p-4 sm:p-6 shadow-lg z-50">
                <button
                    onClick={onClose}
                    className="absolute right-4 top-4 p-1 rounded-none bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:text-black dark:hover:text-white transition-colors z-50"
                >
                    <X size={20} />
                </button>
                <DialogHeader>
                    <DialogTitle className="text-xl font-bold dark:text-white pr-8">Order Details</DialogTitle>
                    <DialogDescription className="sr-only">Order details including items, shipping, and summary</DialogDescription>
                </DialogHeader>

                {isLoading ? (
                    <div className="flex justify-center p-12">
                        <div className="h-8 w-8 animate-spin rounded-none border-4 border-gray-900 border-t-transparent dark:border-white dark:border-t-transparent" />
                    </div>
                ) : error ? (
                    <div className="text-red-500 p-6 text-center font-medium">{"Error loading order details"}</div>
                ) : !order ? (
                    <div className="text-zinc-500 p-6 text-center font-medium">No order data found</div>
                ) : (
                    <div className="space-y-6 pt-2">
                        {/* Header info */}
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 px-1">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Order #{order.orderId}</h3>
                                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                                    Placed on {order.createdAt ? format(new Date(order.createdAt), "MMM do, yyyy h:mm a") : "N/A"}
                                </p>
                            </div>
                            <Badge variant="outline" className={`${getStatusColor(order.status)} px-3 py-1 font-semibold uppercase tracking-wider text-[10px]`}>
                                {order.status}
                            </Badge>
                        </div>

                        {/* Order Items Card */}
                        <div>
                            <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-3 px-1">Order Items</h4>
                            <div className="border border-gray-200 dark:border-zinc-800 rounded-none bg-white dark:bg-zinc-950 overflow-hidden shadow-sm">
                                {order.items?.map((item: any, idx: number) => {
                                    const itemImage = item.specifications?.image || item.specifications?.imageUrl;
                                    const itemName = item.name || item.productName || 'Unknown Item';
                                    return (
                                        <div key={idx} className={`flex gap-4 p-4 sm:p-5 ${idx !== order.items.length - 1 ? 'border-b border-gray-100 dark:border-zinc-800' : ''}`}>
                                            {itemImage ? (
                                                <div className="h-20 w-20 sm:h-24 sm:w-24 bg-gray-50 dark:bg-zinc-900 flex-shrink-0 relative overflow-hidden rounded-none border border-gray-100 dark:border-zinc-800">
                                                    <img src={itemImage} alt={itemName} className="object-cover w-full h-full" />
                                                </div>
                                            ) : (
                                                <div className="h-20 w-20 sm:h-24 sm:w-24 bg-gray-100 dark:bg-zinc-800 flex items-center justify-center flex-shrink-0 text-xs text-gray-400 rounded-none">
                                                    No Image
                                                </div>
                                            )}

                                            <div className="flex-1 flex flex-col justify-between py-1 min-w-0">
                                                <div>
                                                    <div className="flex justify-between items-start gap-2">
                                                        <h5 className="font-bold text-gray-900 dark:text-white text-sm sm:text-base leading-tight truncate">{itemName}</h5>
                                                        <span className="text-xs text-gray-500 dark:text-zinc-400 whitespace-nowrap">Qty: {item.quantity}</span>
                                                    </div>

                                                    {item.specifications?.variantDetails && Array.isArray(item.specifications.variantDetails) && item.specifications.variantDetails.length > 0 && (
                                                        <div className="flex flex-col gap-1 mt-2 text-xs text-gray-500 dark:text-zinc-400">
                                                            {item.specifications.variantDetails.map((v: any, i: number) => (
                                                                <span key={i}><span className="font-medium">{v.label}:</span> {v.value}</span>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="text-right mt-2 sm:mt-0">
                                                    <p className="font-bold text-gray-900 dark:text-white text-base">
                                                        ${(item.unitPrice * item.quantity).toFixed(2)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Two Column Layout for Shipping & Summary */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                            {/* Shipping Information Card */}
                            <div className="border border-gray-200 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-900/50 rounded-none p-5 sm:p-6 shadow-sm flex flex-col">
                                <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Shipping Information</h4>

                                <div className="space-y-5 flex-1 text-sm">
                                    <div>
                                        <p className="text-[10px] font-bold text-gray-400 dark:text-zinc-500 uppercase tracking-wider mb-1">Name</p>
                                        <p className="font-medium text-gray-900 dark:text-zinc-200">{order.shippingAddress?.fullName || 'N/A'}</p>
                                    </div>

                                    <div>
                                        <p className="text-[10px] font-bold text-gray-400 dark:text-zinc-500 uppercase tracking-wider mb-1">Phone</p>
                                        <p className="font-medium text-gray-900 dark:text-zinc-200">{order.shippingAddress?.phone || 'N/A'}</p>
                                    </div>

                                    <div>
                                        <p className="text-[10px] font-bold text-gray-400 dark:text-zinc-500 uppercase tracking-wider mb-1">Address</p>
                                        <div className="font-medium text-gray-900 dark:text-zinc-200">
                                            <p>{order.shippingAddress?.addressLine1}</p>
                                            {order.shippingAddress?.addressLine2 && <p>{order.shippingAddress?.addressLine2}</p>}
                                            <p>{order.shippingAddress?.city}{order.shippingAddress?.state ? `, ${order.shippingAddress.state}` : ''}{order.shippingAddress?.postalCode ? ` - ${order.shippingAddress.postalCode}` : ''}</p>
                                            <p>{order.shippingAddress?.country}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Order Summary & Tracking Card */}
                            <div className="border border-gray-200 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-900/50 rounded-none p-5 sm:p-6 shadow-sm flex flex-col">
                                <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Order Summary</h4>

                                <div className="space-y-4 flex-1">
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-gray-500 dark:text-zinc-400 font-medium">Subtotal</span>
                                        <span className="font-semibold text-gray-900 dark:text-zinc-200">${order.subtotal?.toFixed(2)}</span>
                                    </div>

                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-gray-500 dark:text-zinc-400 font-medium">Shipping Fee</span>
                                        <span className="font-semibold text-gray-900 dark:text-zinc-200">${order.shipping?.toFixed(2)}</span>
                                    </div>

                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-gray-500 dark:text-zinc-400 font-medium">Tax</span>
                                        <span className="font-semibold text-gray-900 dark:text-zinc-200">${order.tax?.toFixed(2)}</span>
                                    </div>

                                    <div className="pt-4 border-t border-gray-200 dark:border-zinc-700">
                                        <div className="flex justify-between items-center">
                                            <span className="text-base font-bold text-gray-900 dark:text-white">Total</span>
                                            <span className="text-lg font-bold text-gray-900 dark:text-white">${order.total?.toFixed(2)}</span>
                                        </div>
                                    </div>

                                    {/* Payment Method Badge Mockup/Display */}
                                    <div className="mt-6 pt-6 border-t border-gray-200 dark:border-zinc-700">
                                        <div className="flex items-center gap-3 bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-none p-3">
                                            <CheckCircle2 className="w-5 h-5 text-green-500" />
                                            <span className="text-sm font-semibold text-gray-900 dark:text-zinc-200">
                                                Paid via {order.paymentMethod ? (order.paymentMethod === 'stripe' ? 'Credit Card' : 'PayPal') : 'Card'}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Tracking Info if available */}
                                    {providerOrders && providerOrders.length > 0 && (
                                        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-zinc-700">
                                            <p className="text-[10px] font-bold text-gray-400 dark:text-zinc-500 uppercase tracking-wider mb-3">Tracking Information</p>
                                            {providerOrders.map((po: any, i: number) => (
                                                <div key={i} className="text-xs space-y-1.5 mb-2 last:mb-0 bg-white dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 rounded-none p-3">
                                                    <div className="flex justify-between">
                                                        <span className="font-medium text-gray-500 dark:text-zinc-400">Provider:</span>
                                                        <span className="font-bold text-gray-900 dark:text-zinc-200 capitalize">{po.provider}</span>
                                                    </div>
                                                    {po.trackingNumber && (
                                                        <div className="flex justify-between">
                                                            <span className="font-medium text-gray-500 dark:text-zinc-400">Tracking:</span>
                                                            <span className="font-bold text-blue-600 dark:text-blue-400 break-all">{po.trackingNumber}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
