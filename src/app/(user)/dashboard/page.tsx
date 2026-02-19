"use client";

import React from "react";
import Link from "next/link";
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
} from "lucide-react";

import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import { logoutUser } from "@/lib/redux/slices/authSlice";
import { useChangePasswordMutation } from "@/lib/redux/api/authApi";
import { useGetUserOrdersQuery } from "@/lib/redux/api/paymentApi";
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

import { toast } from "react-hot-toast";

export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") || "overview";

  const { user } = useAppSelector((state) => state.auth);

  const [changePassword, { isLoading: isChangingPassword }] = useChangePasswordMutation();
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = React.useState(false);
  const [passwordData, setPasswordData] = React.useState({
    newPassword: "",
    confirmNewPassword: ""
  });
  const [showNewPassword, setShowNewPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({ ...prev, [name]: value }));
  };

  const submitPasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmNewPassword) {
      toast.error("New passwords do not match");
      return;
    }

    try {
      await changePassword({
        newPassword: passwordData.newPassword
      }).unwrap();

      toast.success("Password changed successfully");
      setIsPasswordDialogOpen(false);
      setPasswordData({ newPassword: "", confirmNewPassword: "" });
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to change password");
    }
  };

  const { data, isLoading, error } = useGetUserOrdersQuery(undefined, {
    skip: !user,
  });

  // Handle orders data structure from API
  const orders = React.useMemo(() => {
    // Check if data is wrapped in a result property or is directly the array
    if (Array.isArray(data)) return data;
    if (data && Array.isArray((data as any).data)) return (data as any).data;
    if (data && Array.isArray((data as any).result)) return (data as any).result;
    return [];
  }, [data]);

  const { data: wishlistData, isLoading: isWishlistLoading } = useGetWishlistQuery(undefined, {
    skip: !user,
  });
  const [removeFromWishlist] = useRemoveFromWishlistMutation();

  const handleRemoveFromWishlist = async (id: string) => {
    try {
      await removeFromWishlist(id).unwrap();
      toast.success("Removed from wishlist");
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
    return (
      <div className="container mx-auto py-20 px-4 text-center">
        <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
        <p className="mb-6 text-muted-foreground">Please log in to view your dashboard.</p>
        <Link href="/login">
          <Button>Log In</Button>
        </Link>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "completed":
        return "bg-green-100 text-green-800 border-green-200";
      case "processing":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "cancelled":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  return (
    <div className="container mx-auto py-8 px-4 md:px-6 min-h-screen bg-gray-50/50">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16 border-2 border-white shadow-sm">
            <AvatarImage src={user.image} alt={user.firstName} />
            <AvatarFallback className="text-lg bg-primary/10 text-primary">
              {user.firstName?.charAt(0)}
              {user.lastName?.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-3xl font-playfair font-bold text-gray-900">
              Hello, {user.firstName}!
            </h1>
            <p className="text-muted-foreground">{user.email}</p>
          </div>
        </div>
        <Button variant="outline" onClick={handleLogout} className="gap-2 hover:bg-red-500 hover:text-white">
          <LogOut className="h-4 w-4" />
          Log Out
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={(value) => router.push(`/dashboard?tab=${value}`)} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 lg:w-[500px]">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="wishlist">Wishlist</TabsTrigger>
          <TabsTrigger value="settings">Profile</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card className="rounded-none">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                <ShoppingBag className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {isLoading ? "..." : orders.length}
                </div>
                <p className="text-xs text-muted-foreground">
                  Lifetime orders placed
                </p>
              </CardContent>
            </Card>
            <Card className="rounded-none">
            </Card>
            {/* Add more summary cards as needed */}
          </div>

          <Card className="col-span-4 rounded-none">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>
                Your most recent orders and activity.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-2">
                  <div className="h-12 bg-gray-100 rounded-none animate-pulse" />
                  <div className="h-12 bg-gray-100 rounded-none animate-pulse" />
                  <div className="h-12 bg-gray-100 rounded-none animate-pulse" />
                </div>
              ) : orders.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No orders found. <Link href="/gallery" className="text-primary hover:underline">Start shopping!</Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.slice(0, 3).map((order: any) => (
                    <div
                      key={order._id || order.orderId}
                      className="flex items-center justify-between p-4 border rounded-none bg-white shadow-sm"
                    >
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-none bg-primary/10 flex items-center justify-center text-primary">
                          <Package className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">
                            Order #{order.orderId?.slice(-6) || "N/A"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {order.createdAt ? format(new Date(order.createdAt), "MMM dd, yyyy") : "Date Unknown"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge variant="outline" className={getStatusColor(order.status)}>
                          {order.status}
                        </Badge>
                        <span className="font-medium text-sm">
                          ${order.total?.toFixed(2)}
                        </span>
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
          <Card className="rounded-none">
            <CardHeader>
              <CardTitle>Order History</CardTitle>
              <CardDescription>
                View and track all your past orders.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-24 bg-gray-50 rounded-none animate-pulse" />
                  ))}
                </div>
              ) : orders.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Package className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium">No orders yet</h3>
                  <p className="text-muted-foreground mb-4">
                    You haven&apos;t placed any orders yet.
                  </p>
                  <Link href="/gallery">
                    <Button>Browse Gallery</Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order: any) => (
                    <div
                      key={order._id || order.orderId}
                      className="flex flex-col md:flex-row md:items-center justify-between p-6 border rounded-none hover:shadow-md transition-shadow bg-white gap-4"
                    >
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-lg">
                            Order #{order.orderId}
                          </h3>
                          <Badge variant="secondary" className={getStatusColor(order.status)}>
                            {order.status}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {order.createdAt ? format(new Date(order.createdAt), "PPP") : "N/A"}
                          </span>
                          <span>•</span>
                          <span>{order.items?.length || 0} Items</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-6">
                        <div className="text-right">
                          <p className="text-sm text-muted-foreground">Total</p>
                          <p className="text-xl font-bold text-primary">
                            ${order.total?.toFixed(2)}
                          </p>
                        </div>
                        {/* <Button variant="outline" size="sm">
                          View Details
                        </Button> */}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Wishlist Tab */}
        <TabsContent value="wishlist">
          <Card className="rounded-none">
            <CardHeader>
              <CardTitle>My Wishlist</CardTitle>
              <CardDescription>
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
                  <Heart className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium">Your wishlist is empty</h3>
                  <p className="text-muted-foreground mb-4">
                    Save items you love to find them easily later.
                  </p>
                  <Link href="/gallery">
                    <Button className="rounded-none">Browse Gallery</Button>
                  </Link>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                  {wishlistData.data.map((item: any) => {
                    const [guid, ...rest] = item.productId.split('_');
                    const sku = rest.join('_');
                    const href = sku ? `/product-detail/${guid}?sku=${sku}` : `/product-detail/${guid}`;

                    return (
                      <div
                        key={item._id}
                        className="group relative flex flex-col overflow-hidden border bg-white rounded-none transition-all"
                      >
                        <Link href={href} className="aspect-square bg-gray-100 relative overflow-hidden">
                          {item.productImage ? (
                            <img
                              src={item.productImage}
                              alt={item.productName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-muted-foreground">
                              No Image
                            </div>
                          )}
                        </Link>
                        <div className="flex flex-1 flex-col p-4">
                          <h3 className="font-medium line-clamp-1 mb-1">
                            <Link href={href} className="hover:underline">
                              {item.productName}
                            </Link>
                          </h3>
                          <p className="text-sm text-muted-foreground mb-4 capitalize">
                            {item.productType}
                          </p>
                          <div className="mt-auto flex items-center justify-between">
                            <span className="font-bold">
                              {item.productPrice ? `$${item.productPrice.toFixed(2)}` : "Price N/A"}
                            </span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-red-500 hover:text-red-600 hover:bg-red-50 rounded-none h-8 w-8"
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
          <Card className="rounded-none border-zinc-200 shadow-sm">
            <CardHeader>
              <CardTitle>Profile Details</CardTitle>
              <CardDescription>
                Manage your account information.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">First Name</label>
                  <div className="p-3 bg-gray-50 border text-sm font-medium">
                    {user.firstName}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Last Name</label>
                  <div className="p-3 bg-gray-50 border text-sm font-medium">
                    {user.lastName}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Email Address</label>
                  <div className="p-3 bg-gray-50 border text-sm font-medium">
                    {user.email}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Phone</label>
                  <div className="p-3 bg-gray-50 border text-sm font-medium">
                    {user.contactNo || "Not provided"}
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="font-medium">Account Actions</h3>
                <div className="flex gap-4">
                  <Dialog open={isPasswordDialogOpen} onOpenChange={setIsPasswordDialogOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="rounded-none">Change Password</Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px] rounded-none">
                      <DialogHeader>
                        <DialogTitle>Change Password</DialogTitle>
                        <DialogDescription>
                          Make changes to your password here. Click save when you&apos;re done.
                        </DialogDescription>
                      </DialogHeader>
                      <form onSubmit={submitPasswordChange} className="grid gap-4 py-4">

                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="newPassword" className="text-right">
                            New Password
                          </Label>
                          <div className="col-span-3 relative">
                            <Input
                              id="newPassword"
                              name="newPassword"
                              type={showNewPassword ? "text" : "password"}
                              value={passwordData.newPassword}
                              onChange={handlePasswordChange}
                              className="pr-10 rounded-none"
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowNewPassword(!showNewPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                            >
                              {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                          </div>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="confirmNewPassword" className="text-right">
                            Confirm Password
                          </Label>
                          <div className="col-span-3 relative">
                            <Input
                              id="confirmNewPassword"
                              name="confirmNewPassword"
                              type={showConfirmPassword ? "text" : "password"}
                              value={passwordData.confirmNewPassword}
                              onChange={handlePasswordChange}
                              className="pr-10 rounded-none"
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                            >
                              {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                          </div>
                        </div>
                        <DialogFooter>
                          <Button type="button" variant="outline" onClick={() => setIsPasswordDialogOpen(false)} className="rounded-none">
                            Cancel
                          </Button>
                          <Button type="submit" disabled={isChangingPassword} className="rounded-none">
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
    </div>
  );
}
