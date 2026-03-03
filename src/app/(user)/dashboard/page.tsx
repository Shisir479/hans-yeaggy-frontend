"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { format } from "date-fns";
import {
  User,
  Package,
  ShoppingBag,
  CreditCard,
  Settings,
  LogOut,
  MapPin,
  Clock,
  Eye,
  EyeOff,
  Heart,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import { logoutUser } from "@/lib/redux/slices/authSlice";
import { useChangePasswordMutation } from "@/lib/redux/api/authApi";
import { useGetMyOrdersQuery, useGetMyOrderByIdQuery } from "@/lib/redux/api/paymentApi";
import { useGetWishlistQuery, useRemoveFromWishlistMutation } from "@/lib/redux/api/wishlistApi";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { useRouter, useSearchParams } from "next/navigation";
import { OrderDetailsDialog } from "./OrderDetailsDialog";

import { toast } from "react-hot-toast";

export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") || "overview";

  const { user } = useAppSelector((state) => state.auth);
  const [selectedOrderId, setSelectedOrderId] = React.useState<string | null>(null);

  const [changePassword, { isLoading: isChangingPassword }] = useChangePasswordMutation();
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = React.useState(false);
  const [passwordData, setPasswordData] = React.useState({
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: ""
  });
  const [showCurrentPassword, setShowCurrentPassword] = React.useState(false);
  const [showNewPassword, setShowNewPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);

  const [currentPage, setCurrentPage] = React.useState(1);
  const ordersPerPage = 10;

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({ ...prev, [name]: value }));
  };

  const submitPasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordData.currentPassword) {
      toast.error("Please enter your current password");
      return;
    }
    if (passwordData.newPassword !== passwordData.confirmNewPassword) {
      toast.error("New passwords do not match");
      return;
    }
    if (passwordData.newPassword.length < 6) {
      toast.error("New password must be at least 6 characters");
      return;
    }

    try {
      await changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      }).unwrap();

      toast.success("Password changed successfully");
      setIsPasswordDialogOpen(false);
      setPasswordData({ currentPassword: "", newPassword: "", confirmNewPassword: "" });
      setShowCurrentPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to change password");
    }
  };

  const { data, isLoading, error } = useGetMyOrdersQuery({ page: currentPage, limit: ordersPerPage }, {
    skip: !user,
  });
  console.log("data", data)

  // Handle orders data structure from API
  const orders = React.useMemo(() => {
    // Check if data is wrapped in a result property or is directly the array
    if (Array.isArray(data)) return data;
    if (data && Array.isArray((data as any).data)) return (data as any).data;
    if (data && Array.isArray((data as any).result)) return (data as any).result;
    return [];
  }, [data]);

  const meta = React.useMemo(() => {
    if (data && (data as any).meta) return (data as any).meta;
    return null;
  }, [data]);

  const totalOrdersCount = meta?.total || orders.length;
  const totalPages = meta?.totalPages || Math.ceil(orders.length / ordersPerPage) || 1;
  const currentOrders = meta ? orders : orders.slice((currentPage - 1) * ordersPerPage, currentPage * ordersPerPage);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const { data: wishlistData, isLoading: isWishlistLoading } = useGetWishlistQuery(undefined, {
    skip: !user,
  });
  const [removeFromWishlist] = useRemoveFromWishlistMutation();

  const handleRemoveFromWishlist = async (id: string) => {
    try {
      await removeFromWishlist(id).unwrap();
    } catch (error) {
      toast.error("Failed to remove item");
    }
  };

  const handleLogout = () => {
    dispatch(logoutUser());
    toast.success("Logged out successfully");
    router.push("/login");
  };

  if (!user) {
    if (activeTab === "wishlist") {
      return (
        <div className="container mx-auto py-12 px-4 min-h-screen bg-white dark:bg-black font-sans flex flex-col pt-16">

          <div className="text-center mb-6">
            <h1 className="text-[22px] font-semibold mb-1 flex items-center justify-center gap-2 text-gray-800 dark:text-white">
              <Heart className="h-5 w-5 fill-current text-gray-800 dark:text-white" />
              My Wishlist
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Please log in to access your wishlist</p>
          </div>

          <div className="max-w-4xl mx-auto w-full mb-16">
            <Separator className="bg-gray-100 dark:bg-zinc-800" />
          </div>

          <div className="max-w-md mx-auto text-center flex flex-col items-center">
            <div className="w-24 h-24 bg-gray-50 dark:bg-zinc-900 border-4 border-gray-200 dark:border-zinc-800 rounded-full flex items-center justify-center overflow-hidden mb-6">
              <User
                className="h-20 w-20 text-gray-300 dark:text-zinc-600 mt-6"
                strokeWidth={1.5}
              />
            </div>

            <h2 className="text-lg font-medium text-gray-800 dark:text-white mb-2">Login Required</h2>
            <p className="text-[13px] text-gray-500 dark:text-gray-400 mb-8 leading-relaxed max-w-[320px]">
              Please log in to view and manage your wishlist. Your favorites will be saved to your account.
            </p>

            <Link href="/login" className="mb-6">
              <Button className="bg-[#ef4444] hover:bg-[#dc2626] text-white px-8 py-2 h-10 min-w-[120px] font-medium transition-colors">
                Log In
              </Button>
            </Link>

            <p className="text-xs text-gray-500 dark:text-gray-400 flex gap-1">
              Don&apos;t have an account?{" "}
              <Link href="/register" className="text-[#ef4444] hover:underline transition-colors outline-none  rounded-sm">
                Register here
              </Link>
            </p>
          </div>
        </div>
      );
    }

    return (
      <div className="container mx-auto py-20 px-4 text-center bg-white dark:bg-black min-h-screen">
        <h1 className="text-2xl font-bold mb-4 dark:text-white">Access Denied</h1>
        <p className="mb-6 text-muted-foreground dark:text-zinc-400">Please log in to view your dashboard.</p>
        <Link href="/login">
          <Button>Log In</Button>
        </Link>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "completed":
        return "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 border-green-200 dark:border-green-800";
      case "processing":
        return "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800";
      case "pending":
        return "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800";
      case "cancelled":
        return "bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800";
      default:
        return "bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-300 border-gray-200 dark:border-gray-700";
    }
  };

  return (
    <div className="container mx-auto py-8 px-4 md:px-6 min-h-screen bg-gray-50/50 dark:bg-black transition-colors duration-300">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16 border-2 border-white dark:border-zinc-800 shadow-sm">
            <AvatarImage src={user.image} alt={user.firstName} />
            <AvatarFallback className="text-lg bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary-foreground">
              {user.firstName?.charAt(0)}
              {user.lastName?.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-3xl font-playfair font-bold text-gray-900 dark:text-white">
              Hello, {user.firstName}!
            </h1>
            <p className="text-muted-foreground dark:text-zinc-400">{user.email}</p>
          </div>
        </div>
        <Button variant="outline" onClick={handleLogout} className="gap-2 hover:bg-red-500 hover:text-white dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-red-900/50 dark:hover:text-red-200">
          <LogOut className="h-4 w-4" />
          Log Out
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={(value) => router.push(`/dashboard?tab=${value}`)} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 lg:w-[500px] bg-gray-100 dark:bg-zinc-900 p-1">
          <TabsTrigger value="overview" className="data-[state=active]:bg-white dark:data-[state=active]:bg-black dark:data-[state=active]:text-white">Overview</TabsTrigger>
          <TabsTrigger value="orders" className="data-[state=active]:bg-white dark:data-[state=active]:bg-black dark:data-[state=active]:text-white">Orders</TabsTrigger>
          <TabsTrigger value="wishlist" className="data-[state=active]:bg-white dark:data-[state=active]:bg-black dark:data-[state=active]:text-white">Wishlist</TabsTrigger>
          <TabsTrigger value="settings" className="data-[state=active]:bg-white dark:data-[state=active]:bg-black dark:data-[state=active]:text-white">Profile</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card className="rounded-none dark:bg-zinc-900 dark:border-zinc-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium dark:text-zinc-200">Total Orders</CardTitle>
                <ShoppingBag className="h-4 w-4 text-muted-foreground dark:text-zinc-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold dark:text-white">
                  {isLoading ? "..." : totalOrdersCount}
                </div>
                <p className="text-xs text-muted-foreground dark:text-zinc-500">
                  Lifetime orders placed
                </p>
              </CardContent>
            </Card>
            <Card className="rounded-none dark:bg-zinc-900 dark:border-zinc-800 opacity-50">
              {/* Placeholder for stats */}
            </Card>
            {/* Add more summary cards as needed */}
          </div>

          <Card className="col-span-4 rounded-none dark:bg-zinc-900 dark:border-zinc-800">
            <CardHeader>
              <CardTitle className="dark:text-white">Recent Activity</CardTitle>
              <CardDescription className="dark:text-zinc-400">
                Your most recent orders and activity.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-2">
                  <div className="h-12 bg-gray-100 dark:bg-zinc-800 rounded-none animate-pulse" />
                  <div className="h-12 bg-gray-100 dark:bg-zinc-800 rounded-none animate-pulse" />
                  <div className="h-12 bg-gray-100 dark:bg-zinc-800 rounded-none animate-pulse" />
                </div>
              ) : orders.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground dark:text-zinc-400">
                  No orders found. <Link href="/gallery" className="text-primary hover:underline dark:text-white">Start shopping!</Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {currentOrders.slice(0, 3).map((order: any) => (
                    <div
                      key={order._id || order.orderId}
                      className="flex items-center justify-between p-4 border rounded-none bg-white dark:bg-black dark:border-zinc-800 shadow-sm"
                    >
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-none bg-primary/10 dark:bg-zinc-800 flex items-center justify-center text-primary dark:text-white">
                          <Package className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-medium text-sm dark:text-zinc-200">
                            Order #{order.orderId?.slice(-6) || "N/A"}
                          </p>
                          <p className="text-xs text-muted-foreground dark:text-zinc-500">
                            {order.createdAt ? format(new Date(order.createdAt), "MMM dd, yyyy") : "Date Unknown"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge variant="outline" className={getStatusColor(order.status)}>
                          {order.status}
                        </Badge>
                        <span className="font-medium text-sm dark:text-white mr-2">
                          ${order.total?.toFixed(2)}
                        </span>
                        <Button variant="ghost" size="sm" onClick={() => setSelectedOrderId(order.orderId)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Orders Tab */}
        <TabsContent value="orders">
          <Card className="rounded-none dark:bg-zinc-900 dark:border-zinc-800">
            <CardHeader>
              <CardTitle className="dark:text-white">Order History</CardTitle>
              <CardDescription className="dark:text-zinc-400">
                View and track all your past orders.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-24 bg-gray-50 dark:bg-zinc-800 rounded-none animate-pulse" />
                  ))}
                </div>
              ) : orders.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Package className="h-12 w-12 text-muted-foreground dark:text-zinc-500 mb-4" />
                  <h3 className="text-lg font-medium dark:text-zinc-200">No orders yet</h3>
                  <p className="text-muted-foreground dark:text-zinc-400 mb-4">
                    You haven&apos;t placed any orders yet.
                  </p>
                  <Link href="/gallery">
                    <Button>Browse Gallery</Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {currentOrders.map((order: any) => (
                    <div
                      key={order._id || order.orderId}
                      className="flex flex-col p-4 sm:p-6 border rounded-none hover:shadow-md transition-shadow bg-white dark:bg-black dark:border-zinc-800 gap-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
                        <div className="flex-1 space-y-2">
                          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-semibold text-base sm:text-lg dark:text-white break-all sm:break-normal leading-tight">
                                Order #{order.orderId}
                              </h3>
                              <Badge variant="secondary" className={`whitespace-nowrap ${getStatusColor(order.status)} shrink-0`}>
                                {order.status}
                              </Badge>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 text-xs sm:text-sm text-muted-foreground dark:text-zinc-400 flex-wrap">
                            <span className="flex items-center gap-1 shrink-0">
                              <Clock className="h-3 w-3" />
                              {order.createdAt ? format(new Date(order.createdAt), "PPP") : "N/A"}
                            </span>
                            <span className="text-gray-300 dark:text-zinc-700 hidden sm:block">•</span>
                            <span className="shrink-0">{order.items?.length || 0} Items</span>
                          </div>
                        </div>

                        <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center mt-2 sm:mt-0 pt-3 sm:pt-0 border-t sm:border-0 border-gray-100 dark:border-zinc-800">
                          <div className="flex flex-col sm:items-end w-full sm:w-auto text-left sm:text-right">
                            <p className="text-xs text-muted-foreground dark:text-zinc-400">Total</p>
                            <p className="text-lg sm:text-xl font-bold text-primary dark:text-white h-7">
                              ${order.total?.toFixed(2)}
                            </p>
                          </div>
                          <Button variant="outline" size="sm" onClick={() => setSelectedOrderId(order.orderId)} className="rounded-none shrink-0 w-auto">
                            View Details
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-6">
                  <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm text-zinc-700 dark:text-zinc-400">
                        Showing{" "}
                        <span className="font-medium font-sans">
                          {(currentPage - 1) * ordersPerPage + 1}
                        </span>{" "}
                        to{" "}
                        <span className="font-medium font-sans">
                          {Math.min(currentPage * ordersPerPage, totalOrdersCount)}
                        </span>{" "}
                        of{" "}
                        <span className="font-medium font-sans">{totalOrdersCount}</span>{" "}
                        results
                      </p>
                    </div>
                    <div>
                      <nav className="isolate inline-flex -space-x-px rounded-none shadow-sm" aria-label="Pagination">
                        <button
                          onClick={() => handlePageChange(currentPage - 1)}
                          disabled={currentPage === 1}
                          className="relative inline-flex items-center rounded-l-none px-2 py-2 text-zinc-400 ring-1 ring-inset ring-zinc-200 dark:ring-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-50 focus:z-20 focus:outline-offset-0 disabled:cursor-not-allowed bg-white dark:bg-black transition-colors"
                        >
                          <span className="sr-only">Previous</span>
                          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                        </button>
                        {[...Array(totalPages)].map((_, i) => (
                          <button
                            key={i + 1}
                            onClick={() => handlePageChange(i + 1)}
                            className={`relative inline-flex items-center px-4 py-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100 ring-1 ring-inset ring-zinc-200 dark:ring-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 focus:z-20 focus:outline-offset-0 transition-colors ${currentPage === i + 1 ? "bg-zinc-100 dark:bg-zinc-800 z-10" : "bg-white dark:bg-black"
                              }`}
                          >
                            {i + 1}
                          </button>
                        ))}
                        <button
                          onClick={() => handlePageChange(currentPage + 1)}
                          disabled={currentPage === totalPages}
                          className="relative inline-flex items-center rounded-r-none px-2 py-2 text-zinc-400 ring-1 ring-inset ring-zinc-200 dark:ring-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-50 focus:z-20 focus:outline-offset-0 disabled:cursor-not-allowed bg-white dark:bg-black transition-colors"
                        >
                          <span className="sr-only">Next</span>
                          <ChevronRight className="h-5 w-5" aria-hidden="true" />
                        </button>
                      </nav>
                    </div>
                  </div>

                  {/* Mobile Pagination */}
                  <div className="flex flex-1 justify-between sm:hidden items-center">
                    <Button
                      variant="outline"
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="rounded-none dark:border-zinc-800 dark:bg-black"
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" />
                      Prev
                    </Button>
                    <div className="flex items-center text-sm dark:text-zinc-400 px-2 font-medium">
                      {currentPage} / {totalPages}
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="rounded-none dark:border-zinc-800 dark:bg-black"
                    >
                      Next
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Wishlist Tab */}
        <TabsContent value="wishlist">
          <Card className="rounded-none dark:bg-zinc-900 dark:border-zinc-800">
            <CardHeader>
              <CardTitle className="dark:text-white flex items-center gap-2">
                <Heart className="h-5 w-5 fill-current text-gray-800 dark:text-white" />
                My Wishlist</CardTitle>
              <CardDescription className="dark:text-zinc-400">
                Items you&apos;ve saved for later.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isWishlistLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-24 bg-gray-50 rounded-none animate-pulse" />
                  ))}
                </div>
              ) : !wishlistData?.data?.length ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Heart className="h-12 w-12 text-muted-foreground dark:text-zinc-500 mb-4" />
                  <h3 className="text-lg font-medium dark:text-zinc-200">Your wishlist is empty</h3>
                  <p className="text-muted-foreground dark:text-zinc-400 mb-4">
                    Save items you love to find them easily later.
                  </p>
                  <Link href="/gallery">
                    <Button className="rounded-none">Browse Gallery</Button>
                  </Link>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                  {wishlistData.data.map((item: any) => {
                    let href = "";

                    if (item.productType === 'artsy') {
                      href = `/artsy-products/${item.productId}`;
                    } else if (item.productType === 'printful') {
                      if (item.productId && item.productId.includes('_')) {
                        const [pid, variantId] = item.productId.split('_');
                        href = `/products/${pid}?variant=${variantId}`;
                      } else {
                        href = `/products/${item.productId}`;
                      }
                    } else {
                      const [guid, ...rest] = item.productId.split('_');
                      const sku = rest.join('_');
                      href = sku ? `/product-detail/${guid}?sku=${sku}` : `/product-detail/${guid}`;
                    }

                    return (
                      <div
                        key={item._id}
                        className="group relative flex flex-col overflow-hidden border bg-white dark:bg-black dark:border-zinc-800 rounded-none transition-all"
                      >
                        <Link href={href} className="aspect-square bg-gray-100 dark:bg-zinc-900 relative overflow-hidden flex items-center justify-center">
                          {item.productImage ? (
                            <Image
                              src={item.productImage}
                              alt={item.productName || "Product image"}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-muted-foreground dark:text-zinc-600">
                              No Image
                            </div>
                          )}
                        </Link>
                        <div className="flex flex-1 flex-col p-4 dark:bg-black">
                          <h3 className="font-medium line-clamp-1 mb-1">
                            <Link href={href} className="hover:underline dark:text-zinc-200">
                              {item.productName}
                            </Link>
                          </h3>
                          <p className="text-sm text-muted-foreground dark:text-zinc-500 mb-4 capitalize">
                            {item.productType}
                          </p>
                          <div className="mt-auto flex items-center justify-between">
                            <span className="font-bold dark:text-white">
                              {item.productPrice ? `$${item.productPrice.toFixed(2)}` : "Price N/A"}
                            </span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-none h-8 w-8"
                              onClick={() => handleRemoveFromWishlist(item._id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings">
          <Card className="rounded-none border-zinc-200 dark:border-zinc-800 shadow-sm dark:bg-zinc-900">
            <CardHeader>
              <CardTitle className="dark:text-white">Profile Details</CardTitle>
              <CardDescription className="dark:text-zinc-400">
                Manage your account information.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground dark:text-zinc-400">First Name</label>
                  <div className="p-3 bg-gray-50 dark:bg-black dark:border-zinc-800 dark:text-white border text-sm font-medium">
                    {user.firstName}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground dark:text-zinc-400">Last Name</label>
                  <div className="p-3 bg-gray-50 dark:bg-black dark:border-zinc-800 dark:text-white border text-sm font-medium">
                    {user.lastName}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground dark:text-zinc-400">Email Address</label>
                  <div className="p-3 bg-gray-50 dark:bg-black dark:border-zinc-800 dark:text-white border text-sm font-medium">
                    {user.email}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground dark:text-zinc-400">Phone</label>
                  <div className="p-3 bg-gray-50 dark:bg-black dark:border-zinc-800 dark:text-white border text-sm font-medium">
                    {user.contactNo || "Not provided"}
                  </div>
                </div>
              </div>

              <Separator className="dark:bg-zinc-700" />

              <div className="space-y-4">
                <h3 className="font-medium dark:text-white">Account Actions</h3>
                <div className="flex gap-4">
                  <Dialog open={isPasswordDialogOpen} onOpenChange={setIsPasswordDialogOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="rounded-none dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800">Change Password</Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px] rounded-none dark:bg-zinc-900 dark:border-zinc-800">
                      <DialogHeader>
                        <DialogTitle className="dark:text-white">Change Password</DialogTitle>
                        <DialogDescription className="dark:text-zinc-400">
                          Make changes to your password here. Click save when you&apos;re done.
                        </DialogDescription>
                      </DialogHeader>
                      <form onSubmit={submitPasswordChange} className="grid gap-4 py-4">

                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="currentPassword" className="text-right dark:text-zinc-300">
                            Current Password
                          </Label>
                          <div className="col-span-3 relative">
                            <Input
                              id="currentPassword"
                              name="currentPassword"
                              type={showCurrentPassword ? "text" : "password"}
                              value={passwordData.currentPassword}
                              onChange={handlePasswordChange}
                              className="pr-10 rounded-none dark:bg-black dark:border-zinc-700 dark:text-white"
                              placeholder="Enter current password"
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground dark:text-zinc-500 dark:hover:text-zinc-300"
                            >
                              {showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="newPassword" className="text-right dark:text-zinc-300">
                            New Password
                          </Label>
                          <div className="col-span-3 relative">
                            <Input
                              id="newPassword"
                              name="newPassword"
                              type={showNewPassword ? "text" : "password"}
                              value={passwordData.newPassword}
                              onChange={handlePasswordChange}
                              className="pr-10 rounded-none dark:bg-black dark:border-zinc-700 dark:text-white"
                              placeholder="Enter new password"
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowNewPassword(!showNewPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground dark:text-zinc-500 dark:hover:text-zinc-300"
                            >
                              {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                          </div>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="confirmNewPassword" className="text-right dark:text-zinc-300">
                            Confirm Password
                          </Label>
                          <div className="col-span-3 relative">
                            <Input
                              id="confirmNewPassword"
                              name="confirmNewPassword"
                              type={showConfirmPassword ? "text" : "password"}
                              value={passwordData.confirmNewPassword}
                              onChange={handlePasswordChange}
                              className="pr-10 rounded-none dark:bg-black dark:border-zinc-700 dark:text-white"
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground dark:text-zinc-500 dark:hover:text-zinc-300"
                            >
                              {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                          </div>
                        </div>
                        <DialogFooter>
                          <Button type="button" variant="outline" onClick={() => setIsPasswordDialogOpen(false)} className="rounded-none dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800">
                            Cancel
                          </Button>
                          <Button type="submit" disabled={isChangingPassword} className="rounded-none dark:bg-white dark:text-black dark:hover:bg-zinc-200">
                            {isChangingPassword ? "Saving..." : "Save changes"}
                          </Button>
                        </DialogFooter>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <OrderDetailsDialog
        isOpen={!!selectedOrderId}
        onClose={() => setSelectedOrderId(null)}
        orderId={selectedOrderId}
      />
    </div>
  );
}
