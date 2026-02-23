"use client";

import React, { useState, useMemo, useCallback, useRef, useEffect } from "react";
import Image from "next/image";
import { useParams, useSearchParams } from "next/navigation";
import { useListFinerworksImagesQuery } from "@/lib/redux/api/finerworksApi";
import {
  useGetPrintfulProductsQuery,
  useGetPrintfulCategoriesQuery,
  useCreatePrintfulMockupTaskMutation,
  useGetPrintfulMockupTaskResultQuery,
  useGetPrintfulProductQuery,
  useGetPrintfulLayoutTemplatesQuery
} from "@/lib/redux/api/printfulApi";
import {
  useAddToWishlistMutation,
  useCheckInWishlistQuery,
  useRemoveFromWishlistMutation,
  useGetWishlistQuery,
} from "@/lib/redux/api/wishlistApi";
import { useSendEmailToFriendMutation } from "@/lib/redux/api/emailToFriendApi";
import { useAppSelector, useAppDispatch } from "@/lib/redux/hooks";
import { addToCart } from "@/lib/redux/slices/cartSlice";
import { useCartSidebar } from "@/hooks/use-cart-sidebar";
import { toast } from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Loader2,
  ImageIcon,
  Box,
  ShieldCheck,
  RotateCcw,
  Smartphone,
  Mail,
  Heart,
  X
} from "lucide-react";
import OrderForm from "@/components/features/OrderForm";
import LivePreviewARModal from "@/components/preview/LivePreviewARModal";
import WallPreviewTool from "@/components/preview/RoomPreview";
import GlassMagnifier from "@/components/ui/glass-magnifier";
import { WishlistLoginModal } from "@/components/shared/WishlistLoginModal";

// --- Types ---
interface LabelType {
  key: string;
  value: string;
}

interface ProductSize {
  width: number;
  height: number;
}

interface Product {
  sku: string;
  name: string;
  description_short?: string;
  labels: LabelType[];
  product_size?: ProductSize;
  image_url_1?: string;
  total_price: number;
  per_item_price: number;
}

interface PageImage {
  guid: string;
  title: string;
  description: string;
  public_preview_uri: string;
  public_thumbnail_uri: string;
  products: Product[];
}

// Helper Function
const getUniqueValues = (key: string, products: Product[]): string[] => {
  const values = new Set<string>();
  products.forEach((product) => {
    product.labels.forEach((label) => {
      if (label.key === key) values.add(label.value);
    });
  });
  return Array.from(values);
};

export default function ProductDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const dispatch = useAppDispatch();
  const { openSidebar } = useCartSidebar();

  // State for Preview Tools
  const [isAROpen, setIsAROpen] = useState(false);
  const [isWallViewOpen, setIsWallViewOpen] = useState(false);
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Data Loading
  const library = {
    name: "inventory",
    session_id: "1234567890",
    account_key: "dc9e5410-0107-441a-92eb-6a4fd1c34c79",
    site_id: 2,
  };

  const { data, isLoading, isError } = useListFinerworksImagesQuery({
    library,
    page: 1,
    list_products: true,
  });

  const images: any[] = data?.images ?? [];

  // Find the specific image by ID (GUID)
  const image: PageImage | null = useMemo(() => {
    if (!id || images.length === 0) return null;
    const found = images.find((item) => item.guid === id);
    if (!found) return null;
    return {
      guid: found.guid,
      title: found.title,
      description: found.description,
      public_preview_uri: found.public_preview_uri,
      public_thumbnail_uri: found.public_thumbnail_uri,
      products: found.products || [],
    };
  }, [id, images]);

  // --- Email Share Logic ---
  const { user, token } = useAppSelector((state) => state.auth);
  console.log(user, token);
  const [sendEmailToFriend, { isLoading: isSendingEmail }] = useSendEmailToFriendMutation();
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isWishlistModalOpen, setIsWishlistModalOpen] = useState(false);
  const [emailForm, setEmailForm] = useState({
    senderName: "",
    friendEmail: "",
    message: "I found this artwork and thought you might like it!"
  });

  // Pre-fill sender name from Redux
  useEffect(() => {
    if (user) {
      const name = `${user.firstName || ''} ${user.lastName || ''}`.trim();
      if (name) setEmailForm(prev => ({ ...prev, senderName: name }));
    }
  }, [user]);



  // --- Wishlist Logic ---

  const [selections, setSelections] = useState({
    type: "",
    media: "",
    style: "",
    collection: "",
    frame: "",
    baseMat: "",
    glazing: "",
  });

  const searchParams = useSearchParams();

  // Handle Pre-selection from URL or set default
  useEffect(() => {
    if (!image) return;

    const preselectSku = searchParams.get('sku');

    if (preselectSku) {
      if (preselectSku.startsWith('PF-') || preselectSku === 'printful') {
        setSelections(prev => prev.type !== "Other Products" ? { ...prev, type: "Other Products" } : prev);

        if (preselectSku.startsWith('PF-')) {
          const parts = preselectSku.split('-');
          // New Format: PF-{catId}-{prodId}-{varId}
          if (parts.length >= 4) {
            const cId = parts[1].trim();
            const pId = parts[2].trim();
            const vId = parts[3].trim();

            console.log("Restoring Printful State:", { cId, pId, vId });

            setPrintfulSelections(prev => {
              if (prev.categoryId === cId && prev.productId === pId && prev.variantId === vId) return prev;
              return { categoryId: cId, productId: pId, variantId: vId };
            });
          }
          // Old Format: PF-{prodId}-{varId}
          else if (parts.length >= 3) {
            const pId = parts[1].trim();
            const vId = parts[2].trim();
            setPrintfulSelections(prev => {
              if (prev.productId === pId && prev.variantId === vId) return prev;
              return { categoryId: "", productId: pId, variantId: vId };
            });
          }
        }
        return; // Early return for Printful
      } else if (image.products && image.products.length > 0) {
        const foundProduct = image.products.find((p: Product) => p.sku === preselectSku);
        if (foundProduct) {
          const getVal = (k: string) => foundProduct.labels.find((l: LabelType) => l.key === k)?.value || "";
          setSelections({
            type: getVal('type') || "",
            media: getVal('media') || "",
            style: getVal('style') || "",
            collection: getVal('collection') || "",
            frame: getVal('frame') || "",
            baseMat: getVal('base mat') || "",
            glazing: getVal('glazing') || "",
          });
          return; // Early return if product found
        }
      }
    }

    // Default Fallback: Select the first fine art product if no SKU or SKU not found
    if (image.products && image.products.length > 0) {
      // Find the first Finerworks product (not Printful)
      const firstFinerworksProduct = image.products.find(p => !p.labels.some(l => l.key === 'type' && l.value === 'Other Products'));

      if (firstFinerworksProduct && !selections.type && !selections.media) {
        // Only set default if selections are currently empty (to avoid overriding user choices during re-renders)
        const getVal = (k: string) => firstFinerworksProduct.labels.find((l: LabelType) => l.key === k)?.value || "";
        setSelections({
          type: getVal('type') || "",
          media: getVal('media') || "",
          style: getVal('style') || "",
          collection: getVal('collection') || "",
          frame: getVal('frame') || "",
          baseMat: getVal('base mat') || "",
          glazing: getVal('glazing') || "",
        });
      }
    }
  }, [searchParams, image]);

  const [orderForm, setOrderForm] = useState<boolean>(false);

  // ⭐ Cache for mockups: key = "productId-variantId-imageId-placement" -> value = taskKey/imageUrl
  const mockupCache = useRef<Record<string, string | null>>({});

  // --- Printful Integration State ---
  const [printfulSelections, setPrintfulSelections] = useState({
    categoryId: "",
    productId: "",
    variantId: "",
  });

  const [printfulMockup, setPrintfulMockup] = useState<string | null>(null);
  const [mockupTaskKey, setMockupTaskKey] = useState<string | null>(null);
  const [manualLoading, setManualLoading] = useState(false); // New state to cover gap before task key
  const [loadingStatus, setLoadingStatus] = useState("Generating Preview..."); // Dynamic status text

  // ⭐ NEW: Quantity State
  const [quantity, setQuantity] = useState(1);
  const handleIncrement = () => setQuantity((prev) => prev + 1);
  const handleDecrement = () => setQuantity((prev) => (prev > 1 ? prev - 1 : 1));

  // ⭐ NEW: Reference to track current request and abort controller
  const currentRequestRef = useRef<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const { data: printfulCategories } = useGetPrintfulCategoriesQuery(undefined, {
    skip: selections.type !== "Other Products"
  });

  const { data: printfulProducts } = useGetPrintfulProductsQuery(printfulSelections.categoryId, {
    skip: !printfulSelections.categoryId || selections.type !== "Other Products"
  });

  const { data: printfulProductDetails } = useGetPrintfulProductQuery(printfulSelections.productId, {
    skip: !printfulSelections.productId || selections.type !== "Other Products"
  });

  const { data: printfulTemplates } = useGetPrintfulLayoutTemplatesQuery(printfulSelections.productId, {
    skip: !printfulSelections.productId || selections.type !== "Other Products"
  });

  // ⭐ DEBUG: Log Printful Data when it arrives
  React.useEffect(() => {
    if (selections.type === "Other Products") {
      console.log("🔍 [DEBUG] Printful Selections:", printfulSelections);

      if (printfulProductDetails) {
        console.log("📦 [DEBUG] Printful Product Details Response:", printfulProductDetails);
        const result = printfulProductDetails?.data?.result || printfulProductDetails?.result;
        console.log("   👉 Extracted Result:", result);

        if (result) {
          const variants = result.variants || result.product?.variants || [];
          const selectedVariant = variants.find((v: any) => v.id === parseInt(printfulSelections.variantId));
          console.log("   🎯 Selected Variant for Price:", selectedVariant);
          if (selectedVariant) {
            console.log("   💲 Price found:", selectedVariant.retail_price || selectedVariant.price);
          }
        }
      } else {
        console.log("⏳ [DEBUG] Waiting for Product Details...");
      }
    }
  }, [printfulProductDetails, printfulSelections, selections.type]);

  const [createMockupTask, { isLoading: isMockupLoading }] = useCreatePrintfulMockupTaskMutation();

  // ⭐ FIXED: Handle Printful Changes - Clear everything on any change
  const handlePrintfulChange = useCallback((field: string, value: string) => {
    // Cancel any ongoing polling
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }

    // Clear previous mockup and task immediately
    setPrintfulMockup(null);
    setMockupTaskKey(null);
    setMockupTaskKey(null);
    currentRequestRef.current = null;
    setManualLoading(false);
    setLoadingStatus("Generating Preview..."); // Reset status

    setPrintfulSelections(prev => {
      const newSel = { ...prev, [field]: value };
      if (field === "categoryId") {
        return { ...newSel, productId: "", variantId: "" };
      }
      if (field === "productId") {
        return { ...newSel, variantId: "" };
      }
      return newSel;
    });
  }, []);

  // ⭐ FIXED: Manual polling with proper cleanup and request tracking
  React.useEffect(() => {
    if (!mockupTaskKey) {
      console.log("⏸️ No task key, polling stopped");
      return;
    }

    // Create new abort controller for this polling session
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    // Capture current values at the start of this effect
    const capturedTaskKey = mockupTaskKey;
    const capturedProductId = printfulSelections.productId;
    const capturedVariantId = printfulSelections.variantId;
    const capturedRequestId = currentRequestRef.current;

    console.log("⚙️ Setting up manual polling for task:", capturedTaskKey);
    console.log("   Product ID:", capturedProductId);
    console.log("   Variant ID:", capturedVariantId);
    console.log("   Request ID:", capturedRequestId);

    let pollCount = 0;
    const maxPolls = 30;
    let isActive = true;

    const checkMockupStatus = async () => {
      // Check if polling should stop
      if (!isActive || abortController.signal.aborted) {
        console.log("🛑 Polling stopped - inactive or aborted");
        return;
      }

      // ⭐ CRITICAL: Check if the request is still current
      if (currentRequestRef.current !== capturedRequestId) {
        console.log("🛑 Request ID changed, stopping old poll");
        console.log("   Old:", capturedRequestId);
        console.log("   New:", currentRequestRef.current);
        isActive = false;
        return;
      }

      try {
        pollCount++;
        console.log(`🔄 Manual poll #${pollCount}/${maxPolls} for task: ${capturedTaskKey}`);

        const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/printful/mockup-generator/task?task_key=${capturedTaskKey}`;

        const response = await fetch(apiUrl, {
          signal: abortController.signal
        });

        if (!response.ok) {
          console.error("❌ Polling request failed:", response.status, response.statusText);
          return;
        }

        const data = await response.json();
        console.log("📦 Manual Poll Response:", data);

        const result = data?.data?.result || data?.result;
        const status = result?.status;

        console.log("   📊 Status:", status);

        if (status === "completed") {
          const mockups = result?.mockups;
          console.log("   ✅ COMPLETED! Mockups:", mockups);

          if (mockups && mockups.length > 0) {
            const mockupUrl = mockups[0].mockup_url;
            console.log("🎉 MANUAL POLL SUCCESS! Mockup URL:", mockupUrl);

            // ⭐ Final check before updating state
            if (isActive && currentRequestRef.current === capturedRequestId && !abortController.signal.aborted) {
              setPrintfulMockup(mockupUrl);
              setMockupTaskKey(null);
              isActive = false;
            } else {
              console.log("⚠️ Ignoring result - request is no longer current");
            }
          } else {
            console.error("⚠️ Completed but no mockups array!");
          }
        } else if (status === "failed") {
          console.error("❌ Mockup generation failed:", result);
          if (isActive && currentRequestRef.current === capturedRequestId) {
            setMockupTaskKey(null);
            isActive = false;
            toast.error("Failed to generate preview");
          }
        } else if (status === "pending") {
          console.log("   ⏳ Still pending, will retry in 2s...");
        }

        if (pollCount >= maxPolls && isActive) {
          console.log("⏱️ Max polling attempts reached");
          isActive = false;
          if (currentRequestRef.current === capturedRequestId) {
            toast.error("Mockup generation timeout");
            setMockupTaskKey(null);
          }
        }
      } catch (error: any) {
        if (error.name === 'AbortError') {
          console.log("🛑 Fetch aborted");
          isActive = false;
          return;
        }
        console.error("❌ Manual poll error:", error);
        if (pollCount >= maxPolls) {
          isActive = false;
          if (currentRequestRef.current === capturedRequestId) {
            setMockupTaskKey(null);
          }
        }
      }
    };

    // Start immediately
    console.log("🚀 Starting immediate poll...");
    checkMockupStatus();

    // Set up interval for subsequent polls
    const intervalId = setInterval(() => {
      if (isActive && !abortController.signal.aborted) {
        checkMockupStatus();
      } else {
        clearInterval(intervalId);
      }
    }, 2000);

    // Cleanup function
    return () => {
      console.log("🛑 Cleaning up manual polling for task:", capturedTaskKey);
      isActive = false;
      abortController.abort();
      clearInterval(intervalId);
    };
  }, [mockupTaskKey]);

  // ⭐ FIXED: Mockup Generation Effect with proper request tracking
  React.useEffect(() => {
    const debounceTimer = setTimeout(() => {
      // 1. Initial Checks
      if (
        !printfulSelections.productId ||
        !printfulSelections.variantId ||
        !image?.public_preview_uri ||
        selections.type !== "Other Products"
      ) {
        return;
      }

      // 2. Wait for Data
      if (!printfulTemplates?.data?.result?.templates?.length || !printfulProductDetails?.data?.result) {
        return;
      }

      const variantIdInt = parseInt(printfulSelections.variantId);
      if (isNaN(variantIdInt)) return;

      // ⭐ Create unique request ID
      const requestId = `${printfulSelections.productId}-${printfulSelections.variantId}-${Date.now()}`;
      console.log("🆔 New Request ID:", requestId);

      // 3. Get Templates and Product Files to determine valid placements
      const templates = printfulTemplates.data.result.templates;
      const productResult = printfulProductDetails.data.result;
      const productFiles = productResult.product?.files || productResult.files || [];

      // Find template that supports this variant
      let selectedTemplate = templates.find((t: any) =>
        t.variant_ids && t.variant_ids.includes(variantIdInt)
      );

      // Fallback: Use first available template
      if (!selectedTemplate) {
        selectedTemplate = templates[0];
      }

      if (!selectedTemplate) {
        console.error("❌ No template found for variant");
        return;
      }

      console.log(`✅ Selected Template:`, selectedTemplate);
      console.log(`📦 Product Files:`, productFiles);

      // 4. CRITICAL: Determine the correct placement
      let placement = selectedTemplate.placement;

      console.log("🔍 Detecting Placement...");
      console.log("   Template placement:", placement);
      console.log("   Product files:", productFiles.map((f: any) => ({ id: f.id, type: f.type })));

      if (!placement && productFiles.length > 0) {
        const hasOnlyDefaultFiles = productFiles.every((f: any) =>
          ['default', 'label_inside', 'mockup', 'preview'].includes(f.type)
        );

        if (hasOnlyDefaultFiles) {
          placement = undefined;
          console.log(`   ℹ️  Poster/Print product detected - placement will be omitted`);
        } else {
          const validPlacements = ['front', 'back', 'embroidery_front', 'embroidery_back',
            'embroidery_chest_left', 'embroidery_chest_center'];

          for (const validPlacement of validPlacements) {
            const file = productFiles.find((f: any) =>
              f.type === validPlacement || f.id === validPlacement
            );
            if (file) {
              placement = file.type || file.id;
              console.log(`   ✅ Found valid placement: "${placement}"`);
              break;
            }
          }

          if (!placement) {
            const firstFile = productFiles.find((f: any) =>
              f.type !== 'default' && f.type !== 'mockup' && f.type !== 'preview'
            );
            if (firstFile) {
              placement = firstFile.type || firstFile.id;
            } else {
              placement = 'front';
            }
            console.log(`   ⚠️  Using fallback placement: "${placement}"`);
          }
        }
      }

      console.log(`📍 Final Placement:`, placement || "(none - will be omitted)");

      // 5. Position Data
      const positionData = {
        area_width: selectedTemplate.print_area_width,
        area_height: selectedTemplate.print_area_height,
        width: selectedTemplate.print_area_width,
        height: selectedTemplate.print_area_height,
        top: 0,
        left: 0,
      };

      // 6. Build Payload
      const fileConfig: any = {
        image_url: image.public_preview_uri,
        position: positionData
      };

      if (placement) {
        fileConfig.placement = placement;
      } else {
        fileConfig.type = 'default';
      }

      const payload = {
        productId: printfulSelections.productId,
        mockupData: {
          variant_ids: [variantIdInt],
          format: "jpg",
          files: [fileConfig]
        }
      };

      console.log("📤 Final Payload:", JSON.stringify(payload, null, 2));

      // 7. Generate Mockup
      const generate = async (retryCount = 0) => {
        try {
          // ⭐ Cancel any previous request ONLY on first try
          // If retrying, we want to keep going
          if (retryCount === 0 && abortControllerRef.current) {
            abortControllerRef.current.abort();
          }

          // ⭐ Generate Cache Key
          const cacheKey = `${printfulSelections.productId}-${variantIdInt}-${image.guid}-${placement || 'default'}`;

          // START MANUAL LOADING ON EVERY ATTEMPT to ensure no flicker
          setManualLoading(true);

          if (retryCount === 0) {

            // ⭐ Check Cache
            if (mockupCache.current[cacheKey]) {
              console.log("⚡ Serving from Cache:", cacheKey);
              setMockupTaskKey(mockupCache.current[cacheKey]);
              setPrintfulMockup(null);
              return;
            }

            // ⭐ Clear previous state and set new request ID only on first try
            setPrintfulMockup(null);
            setMockupTaskKey(null);
            currentRequestRef.current = requestId;
            setManualLoading(true); // START LOADING
          }

          console.log(`🚀 Sending mockup generation request... (Attempt ${retryCount + 1})`, requestId);
          const res = await createMockupTask(payload).unwrap();

          // ⭐ Check if this request is still current AFTER the await
          if (currentRequestRef.current !== requestId) {
            console.log("⚠️ Request is no longer current, ignoring result");
            return;
          }

          console.log("📥 Response received:", res);

          // Handle Backend Queue Errors gracefully
          if (res?.success === false) {
            console.error("❌ Backend Error:", res.error);
            throw { data: { error: res.error }, status: res.error?.code || 500 };
          }

          const taskKey = res?.task_key || res?.result?.task_key || res?.data?.result?.task_key;

          if (taskKey) {
            console.log("✅ Task Created:", taskKey);
            console.log("⏰ Setting task key for polling...");

            // ⭐ Save to Cache
            mockupCache.current[cacheKey] = taskKey;

            setMockupTaskKey(taskKey);
            setManualLoading(false); // Handover to polling logic
            setLoadingStatus("Processing..."); // Update text for polling phase
          } else {
            console.error("⚠️ No task_key found in response:", res);
          }
        } catch (err: any) {
          if (err?.name === 'AbortError') {
            console.log("⏸️ Request aborted");
            return;
          }

          // ⭐ Only show error if this request is still current
          if (currentRequestRef.current !== requestId) {
            console.log("⚠️ Error for old request, ignoring");
            return;
          }

          // ⭐ Check for 429 Too Many Requests (Rate Limit)
          const isRateLimit = err?.status === 429 ||
            err?.data?.status === 429 ||
            err?.data?.error?.message?.includes("429");

          if (isRateLimit) {
            // Updated Logic: "Gentle Long Polling"
            // Parse wait time from error if possible (e.g. "try again after 23 seconds")
            let waitTime = 10;
            const errorMsg = err?.data?.error?.message || err?.message || "";
            const match = errorMsg.match(/after (\d+) seconds/i);

            if (match && match[1]) {
              waitTime = parseInt(match[1]) + 1; // Add 1s buffer
            }

            // Printful typically asks for around 20-40s when hit
            // We limit retries to 5 attempts to avoid infinite loops if it's stuck
            if (retryCount < 5) {
              console.warn(`⚠️ Rate limit caught (429). Retrying in ${waitTime}s... (Attempt ${retryCount + 1}/5)`);

              // Professional UX: Show status in overlay, NO TOAST
              setLoadingStatus(`High traffic. Queueing request... ${waitTime}s`);

              // Countdown updater for Overlay
              let timeLeft = waitTime;
              const countdownInterval = setInterval(() => {
                timeLeft -= 1;
                if (timeLeft > 0) {
                  setLoadingStatus(`High traffic. Queueing request... ${timeLeft}s`);
                } else {
                  clearInterval(countdownInterval);
                  setLoadingStatus("Generating Preview..."); // Reset text before retry
                }
              }, 1000);

              // DO NOT turn off manualLoading here. Keep it TRUE so the spinner stays.

              setTimeout(() => {
                if (currentRequestRef.current === requestId) {
                  generate(retryCount + 1);
                }
              }, waitTime * 1000);
              return;
            } else {
              console.error("❌ Max retries reached for mockup generation.");
              toast.error("Mockup generation timed out. Please refresh.");
              setManualLoading(false); // Stop loader
              setLoadingStatus("Generating Preview...");
              return;
            }
          }

          // Safely log error object
          console.error("❌ Mockup Failed:", { ...err });
          setManualLoading(false); // Stop loader on error
          setLoadingStatus("Generating Preview...");

          if (err?.data?.error) {
            console.error("Error Details:", { ...err.data.error });
            const placementList = productFiles.map((f: any) => f.type || f.id);
            console.log("💡 Available placements from product:", placementList);

            if (err.data.error.api_error_code === "MG-4") {
              toast.error("This specific product variant cannot be generated automatically. Please try a different variant or style.", { duration: 5000 });
            } else {
              // Show toast only for non-rate-limit errors
              toast.error(`Mockup Error: ${err.data.error.message || 'Unknown error'}`);
            }
          }
        }
      };

      console.log("🎬 Calling generate function...");
      generate(0);

    }, 1000);

    return () => clearTimeout(debounceTimer);
  }, [
    printfulSelections.productId,
    printfulSelections.variantId,
    image,
    createMockupTask,
    selections.type,
    printfulTemplates,
    printfulProductDetails
  ]);

  // Helper to filter products
  const getFilteredProducts = (sourceProducts: Product[], criteria: Partial<typeof selections>) => {
    return sourceProducts.filter(product => {
      return Object.entries(criteria).every(([key, value]) => {
        if (!value) return true;
        const labelKey = key === "baseMat" ? "base mat" : key;
        return product.labels.some(label => label.key === labelKey && label.value === value);
      });
    });
  };

  // --- Cascading Product Pools ---
  const allProducts = useMemo(() => image?.products || [], [image]);

  const productsAfterType = useMemo(() =>
    selections.type ? getFilteredProducts(allProducts, { type: selections.type }) : [],
    [allProducts, selections.type]);

  const productsAfterMedia = useMemo(() =>
    selections.media ? getFilteredProducts(productsAfterType, { media: selections.media }) : [],
    [productsAfterType, selections.media]);

  const productsAfterStyle = useMemo(() =>
    selections.style ? getFilteredProducts(productsAfterMedia, { style: selections.style }) : [],
    [productsAfterMedia, selections.style]);

  const productsAfterCollection = useMemo(() =>
    selections.collection ? getFilteredProducts(productsAfterStyle, { collection: selections.collection }) : [],
    [productsAfterStyle, selections.collection]);

  const productsAfterFrame = useMemo(() =>
    selections.frame ? getFilteredProducts(productsAfterCollection, { frame: selections.frame }) : [],
    [productsAfterCollection, selections.frame]);

  const productsAfterBaseMat = useMemo(() =>
    selections.baseMat ? getFilteredProducts(productsAfterFrame, { baseMat: selections.baseMat }) : [],
    [productsAfterFrame, selections.baseMat]);

  const filteredProducts = useMemo(() => {
    if (!image?.products) return [];
    return getFilteredProducts(image.products, selections);
  }, [image, selections]);

  // --- Dynamic Options ---
  const allTypes = useMemo(() => {
    const types = getUniqueValues("type", allProducts);
    return [...types, "Other Products"];
  }, [allProducts]);
  const allMedia = useMemo(() => getUniqueValues("media", productsAfterType), [productsAfterType]);
  const allStyles = useMemo(() => getUniqueValues("style", productsAfterMedia), [productsAfterMedia]);
  const allCollections = useMemo(() => getUniqueValues("collection", productsAfterStyle), [productsAfterStyle]);
  const allFrames = useMemo(() => getUniqueValues("frame", productsAfterCollection), [productsAfterCollection]);
  const allBaseMats = useMemo(() => getUniqueValues("base mat", productsAfterFrame), [productsAfterFrame]);
  const allGlazings = useMemo(() => getUniqueValues("glazing", productsAfterBaseMat), [productsAfterBaseMat]);

  const handleDropdownChange = useCallback((field: string, value: string) => {
    // ⭐ Clear Printful mockup when changing type
    if (field === "type") {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
      setPrintfulMockup(null);
      setMockupTaskKey(null);
      setMockupTaskKey(null);
      currentRequestRef.current = null;
      setManualLoading(false);
      setLoadingStatus("Generating Preview..."); // Reset status
    }

    setSelections((prev) => {
      const newSelections = { ...prev, [field]: value };
      if (field === "type" && value === "Other Products") {
        return { ...prev, type: "Other Products", media: "", style: "", collection: "", frame: "", baseMat: "", glazing: "" };
      }
      if (field === "type") return { ...newSelections, media: "", style: "", collection: "", frame: "", baseMat: "", glazing: "" };
      if (field === "media") return { ...newSelections, style: "", collection: "", frame: "", baseMat: "", glazing: "" };
      if (field === "style") return { ...newSelections, collection: "", frame: "", baseMat: "", glazing: "" };
      if (field === "collection") return { ...newSelections, frame: "", baseMat: "", glazing: "" };
      if (field === "frame") return { ...newSelections, baseMat: "", glazing: "" };
      if (field === "baseMat") return { ...newSelections, glazing: "" };
      return newSelections;
    });

    if (field === "type" && value !== "Other Products") {
      setPrintfulSelections({ categoryId: "", productId: "", variantId: "" });
    }
    setOrderForm(false);
  }, []);

  // --- FINAL PRODUCT CALCULATION ---
  const finalProduct = useMemo(() => {
    // 1. Check for Printful ("Other Products") FIRST
    if (selections.type === "Other Products") {
      if (!printfulSelections.productId || !printfulSelections.variantId) return null;

      const pProduct = printfulProducts?.data?.result?.find((p: any) => p.id === parseInt(printfulSelections.productId));

      let dynamicPrice = 50;
      let variantName = "Standard";
      // Try to get title from the specific product details first, fallback to the list find
      let productTitle = printfulProductDetails?.data?.result?.product?.title ||
        printfulProductDetails?.data?.result?.product?.name ||
        pProduct?.title ||
        "Custom Print";

      const result = printfulProductDetails?.data?.result;

      if (result) {
        // Variants can be in result.variants or result.product.variants depending on endpoint
        const variants = result.variants || result.product?.variants || [];

        // Find the specific variant
        const pVariant = variants.find((v: any) => v.id === parseInt(printfulSelections.variantId));

        if (pVariant) {
          // Construct a rich variant name if properties exist
          // Priority: Full Name > Color + Size > Size > "Standard"
          if (pVariant.name) {
            variantName = pVariant.name;
          } else if (pVariant.color && pVariant.size) {
            variantName = `${pVariant.color} / ${pVariant.size}`;
          } else if (pVariant.size) {
            variantName = `Size: ${pVariant.size}`;
          } else {
            variantName = "Standard Option";
          }

          if (pVariant.retail_price) {
            dynamicPrice = parseFloat(pVariant.retail_price);
          } else if (pVariant.price) {
            dynamicPrice = parseFloat(pVariant.price);
          }
        }
      }

      // Final fallback if variantName is still empty/Standard check
      if (!variantName || variantName === "Standard") {
        variantName = "Standard Option";
      }

      // If API failed to give a price, fallback to 50 ONLY if strictly necessary
      if (dynamicPrice === 0) dynamicPrice = 50;
      console.log("dynamicPrice", dynamicPrice);

      return {
        sku: `PF-${printfulSelections.productId}-${printfulSelections.variantId}`,
        name: productTitle,
        description_short: "Custom Print on Demand Product",
        labels: [
          { key: "type", value: "Other Products" },
          { key: "printful_product", value: productTitle },
          { key: "printful_variant", value: variantName }
        ],
        image_url_1: printfulMockup || image?.public_preview_uri,
        total_price: dynamicPrice,
        per_item_price: dynamicPrice,
        product_size: { width: 0, height: 0 }
      } as Product;
    }

    // 2. Check for Finerworks
    if (filteredProducts.length === 0) return null;

    if (allTypes.length > 0 && !selections.type) return null;
    if (allMedia.length > 0 && !selections.media) return null;
    if (allStyles.length > 0 && !selections.style) return null;
    if (allCollections.length > 0 && !selections.collection) return null;

    return filteredProducts[0];
  }, [
    filteredProducts,
    selections,
    allTypes,
    allMedia,
    allStyles,
    allCollections,
    printfulSelections,
    printfulProducts,
    printfulProductDetails,
    printfulMockup,
    image
  ]);

  const selectedImage = useMemo(() => {
    if (!image) return "";
    if (finalProduct && finalProduct.image_url_1) return finalProduct.image_url_1;
    if (selections.type === "Other Products") return printfulMockup || image.public_preview_uri;
    return image.public_preview_uri;
  }, [finalProduct, image, selections.type, printfulMockup]);

  // --- Sync URL with selected SKU to persist on reload ---
  useEffect(() => {
    try {
      const currentUrl = new URL(window.location.href);
      let newSku = null;

      if (selections.type === "Other Products" && printfulSelections.categoryId && printfulSelections.productId && printfulSelections.variantId) {
        newSku = `PF-${printfulSelections.categoryId}-${printfulSelections.productId}-${printfulSelections.variantId}`;
      } else if (finalProduct?.sku) {
        newSku = finalProduct.sku;
      }

      if (newSku) {
        currentUrl.searchParams.set("sku", newSku);
        window.history.replaceState(null, '', currentUrl.toString());
      }
    } catch (err) {
      console.error("Error updating URL:", err);
    }
  }, [finalProduct?.sku, selections.type, printfulSelections]);

  // --- Wishlist Logic ---
  const { data: wishlistData } = useGetWishlistQuery(undefined, { skip: !user });
  const [addToWishlist] = useAddToWishlistMutation();
  const [removeFromWishlist] = useRemoveFromWishlistMutation();

  const targetProductId = useMemo(() => {
    // Special handling for Printful to include Category ID for full restoration
    if (selections.type === "Other Products" && printfulSelections.categoryId && printfulSelections.productId && printfulSelections.variantId) {
      return `${image?.guid || id}_PF-${printfulSelections.categoryId}-${printfulSelections.productId}-${printfulSelections.variantId}`;
    }

    // Use SKU for uniqueness if available (combining GUID for navigation + SKU for variant uniqueness)
    if (finalProduct?.sku) {
      return `${image?.guid || id}_${finalProduct.sku}`;
    }

    // Fallback for Printful if finalProduct not yet ready
    if (selections.type === "Other Products") {
      return `${image?.guid || id}_printful`;
    }

    // Default fallback to just GUID
    return image?.guid || id;
  }, [selections.type, image, id, finalProduct, printfulSelections]);

  const wishlistItem = useMemo(() => {
    if (!wishlistData?.data || !Array.isArray(wishlistData.data)) return null;
    return wishlistData.data.find((item: any) => String(item.productId) === String(targetProductId));
  }, [wishlistData, targetProductId]);

  const isWithlisted = !!wishlistItem;

  const handleWishlistToggle = async () => {
    if (!user) {
      setIsWishlistModalOpen(true);
      return;
    }

    if (!image) return;

    try {
      if (isWithlisted) {
        if (!wishlistItem?._id) {
          console.error("Cannot remove: Missing wishlist item ID");
          return;
        }
        await removeFromWishlist(wishlistItem._id).unwrap();
      } else {
        const payload = {
          productId: targetProductId,
          productType: selections.type === "Other Products" ? "printful" : "finerworks",
          productName: selections.type === "Other Products"
            ? (finalProduct?.name || image.title || "Custom Print")
            : (selections.type || image.title || "Custom Art"),
          productImage: selectedImage || image.public_preview_uri || "",
          productPrice: finalProduct?.total_price || 0,
        };
        console.log("Adding to wishlist:", payload);
        await addToWishlist(payload).unwrap();

      }
    } catch (error: any) {
      console.error("Wishlist error:", error);
    }
  };

  const handleEmailShare = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast.error("Please log in to share artworks.");
      return;
    }

    try {
      let shareUrl = window.location.href;
      try {
        const currentUrl = new URL(window.location.href);
        if (selections.type === "Other Products" && printfulSelections.categoryId && printfulSelections.productId && printfulSelections.variantId) {
          currentUrl.searchParams.set("sku", `PF-${printfulSelections.categoryId}-${printfulSelections.productId}-${printfulSelections.variantId}`);
        } else if (finalProduct?.sku) {
          currentUrl.searchParams.set("sku", finalProduct.sku);
        }
        shareUrl = currentUrl.toString();
      } catch (err) {
        console.error("Error generating share URL:", err);
      }

      const payload = {
        senderName: emailForm.senderName || "Art Enthusiast",
        senderEmail: user.email,
        recipientEmails: [emailForm.friendEmail],
        productName: image?.title || "Fine Art",
        productUrl: shareUrl,
        imageUrl: selectedImage || image?.public_preview_uri || "",
        message: emailForm.message
      };

      await sendEmailToFriend(payload).unwrap();
      toast.success("Email sent successfully!");
      setIsEmailModalOpen(false);
      setEmailForm(prev => ({ ...prev, message: "I found this artwork and thought you might like it!", friendEmail: "" }));

    } catch (error: any) {
      console.error("Share error:", error);
      toast.error(error?.data?.message || "Too many email requests, please try again after 1 hour");
    }
  };

  const isGeneratingMockup = isMockupLoading || manualLoading || (mockupTaskKey !== null && !printfulMockup);

  const handleAddToCart = () => {
    if (!finalProduct || !image) return;

    // Custom Data Logic for Printful vs Standard
    let variantDetails = [];

    if (selections.type === "Other Products") {
      // PRINTFUL DATA MAPPING
      variantDetails = [
        {
          label: "Product",
          value: finalProduct.labels.find(l => l.key === "printful_product")?.value || "Custom Print"
        },
        {
          label: "Variant",
          value: finalProduct.labels.find(l => l.key === "printful_variant")?.value || "Standard"
        }
      ];
    } else {
      // STANDARD FINE ART DATA MAPPING
      variantDetails = [
        {
          label: "Medium",
          value: finalProduct.labels.find(l => l.key === "media")?.value || selections.media || "Standard"
        },
        {
          label: "Size",
          value: finalProduct.product_size
            ? `${finalProduct.product_size.width}x${finalProduct.product_size.height}`
            : (finalProduct.labels.find(l => l.key === "collection")?.value || selections.collection || "Standard")
        },
        {
          label: "Finishing",
          value: (() => {
            const frame = finalProduct.labels.find(l => l.key === "frame")?.value;
            const mat = finalProduct.labels.find(l => l.key === "base mat")?.value;
            if (frame) {
              return frame + (mat ? ` + ${mat}` : "");
            }
            return "Just The Print";
          })()
        }
      ];
    }

    const cartProduct = {
      _id: finalProduct.sku,
      productTitle: image.title,
      name: finalProduct.name,
      price: finalProduct.total_price,
      category: "Art",
      image: selectedImage,
      sku: finalProduct.sku,
      productType: selections.type === "Other Products" ? "printful" : "finerworks",
      quantity: quantity,
      variantDetails: variantDetails,
      // Add Printful Data
      selectedOptions: selections.type === "Other Products" ? {
        variant_id: parseInt(printfulSelections.variantId),
        files: [
          {
            type: "default",
            url: image.public_preview_uri
          }
        ]
      } : undefined
    };

    dispatch(addToCart(cartProduct));
    openSidebar();
  };

  if (isLoading) return <div className="h-screen flex items-center justify-center bg-white dark:bg-black"><Loader2 className="animate-spin w-10 h-10 text-gray-900 dark:text-white" /></div>;
  if (isError || !image) return <div className="h-screen flex items-center justify-center bg-white dark:bg-black text-red-500">Product not found</div>;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black text-gray-900 dark:text-white py-12 px-4 md:px-8 transition-colors duration-300">

      {/* Modals */}
      <WishlistLoginModal
        isOpen={isWishlistModalOpen}
        onClose={() => setIsWishlistModalOpen(false)}
      />
      <LivePreviewARModal isOpen={isAROpen} onClose={() => setIsAROpen(false)} imageSrc={selectedImage} />
      <WallPreviewTool isOpen={isWallViewOpen} onClose={() => setIsWallViewOpen(false)} productImage={selectedImage} />
      {isZoomOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 cursor-zoom-out" onClick={() => setIsZoomOpen(false)}>
          <Image src={selectedImage} alt="Zoom" width={1400} height={1400} className="max-w-full max-h-[95vh] object-contain" />
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-12 gap-10">

          {/* --- LEFT COLUMN: Image & Tools (7/12 cols) --- */}
          <div className="lg:col-span-6 flex flex-col items-center justify-start h-full">
            <div className="relative w-full max-w-[500px] py-5 transition-colors duration-300">
              <div
                className="relative w-full flex items-center justify-center aspect-square md:h-[500px]"
              >
                {/* Loading Overlay */}
                {isGeneratingMockup && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/80 dark:bg-black/80 backdrop-blur-sm transition-all duration-300">
                    <Loader2 className="w-10 h-10 animate-spin text-black dark:text-white" />
                    <p className="text-sm font-medium mt-2 text-gray-700 dark:text-gray-300 animate-pulse">{loadingStatus}</p>
                  </div>
                )}

                {selectedImage ? (
                  <GlassMagnifier
                    src={selectedImage}
                    alt={image.title}
                    className="w-full h-full flex items-center justify-center cursor-zoom-in"
                    imageClassName="max-h-full max-w-full object-contain "
                    magnifierWidth={180}
                    magnifierHeight={180}
                    zoomLevel={2}
                    onClick={() => setIsZoomOpen(true)}
                    disabled={isMobile}
                  />
                ) : (
                  <div className="flex items-center justify-center w-full h-full text-gray-300 dark:text-zinc-600 bg-gray-50 dark:bg-zinc-900">
                    No Image Available
                  </div>
                )}
              </div>
            </div>

            {/* Visual Tools Bar */}
            <div className="flex items-center justify-center md:gap-8 gap-4 w-full mt-8 md:px-6">
              <button
                onClick={() => setIsAROpen(true)}
                disabled={selections.type === "Other Products"}
                className={`flex flex-col md:p-2 items-center gap-3 group ${selections.type === "Other Products" ? "opacity-30 cursor-not-allowed" : ""}`}
              >
                <div className={`p-2 border-2 border-gray-900 dark:border-zinc-100 text-gray-900 dark:text-zinc-100 ${selections.type !== "Other Products" ? "group-hover:bg-gray-900 dark:group-hover:bg-zinc-100 group-hover:text-white dark:group-hover:text-black" : ""} transition-all duration-300 shadow-sm`}>
                  <Smartphone size={24} strokeWidth={2} />
                </div>
                <span className={`text-xs uppercase tracking-wide font-bold text-gray-900 dark:text-zinc-100 ${selections.type !== "Other Products" ? "group-hover:underline" : ""} transition-colors duration-300`}>
                  Live AR
                </span>
              </button>

              <button
                onClick={() => setIsWallViewOpen(true)}
                disabled={selections.type === "Other Products"}
                className={`flex flex-col md:p-2 items-center gap-3 group ${selections.type === "Other Products" ? "opacity-30 cursor-not-allowed" : ""}`}
              >
                <div className={`p-2 border-2 border-gray-900 dark:border-zinc-100 text-gray-900 dark:text-zinc-100 ${selections.type !== "Other Products" ? "group-hover:bg-gray-900 dark:group-hover:bg-zinc-100 group-hover:text-white dark:group-hover:text-black" : ""} transition-all duration-300 shadow-sm`}>
                  <ImageIcon size={24} strokeWidth={2} />
                </div>
                <span className={`text-xs uppercase tracking-wide font-bold text-gray-900 dark:text-zinc-100 ${selections.type !== "Other Products" ? "group-hover:underline" : ""} transition-colors duration-300`}>
                  Wall View
                </span>
              </button>

              <button
                onClick={handleWishlistToggle}
                disabled={!finalProduct || isGeneratingMockup || (selections.type === "Other Products" && !printfulMockup)}
                className={`flex flex-col md:p-2 items-center gap-3 group ${(!finalProduct || isGeneratingMockup || (selections.type === "Other Products" && !printfulMockup)) ? "opacity-30 cursor-not-allowed pointer-events-none" : ""}`}
              >
                <div className={`p-2 border-2 ${isWithlisted ? "bg-red-50 border-red-500 text-red-500" : "border-gray-900 dark:border-zinc-100 text-gray-900 dark:text-zinc-100 group-hover:bg-gray-900 dark:group-hover:bg-zinc-100 group-hover:text-white dark:group-hover:text-black"} transition-all duration-300 shadow-sm`}>
                  <Heart size={24} strokeWidth={2} fill={isWithlisted ? "currentColor" : "none"} />
                </div>
                <span className={`text-xs uppercase tracking-wide font-bold ${isWithlisted ? "text-red-500" : "text-gray-900 dark:text-zinc-100"} group-hover:underline transition-colors duration-300`}>
                  {isWithlisted ? "Saved" : "Favorites"}
                </span>
              </button>

              <button
                onClick={() => setIsEmailModalOpen(true)}
                className="flex flex-col md:p-2 items-center gap-3 group"
              >
                <div className="p-2 border-2 border-gray-900 dark:border-zinc-100 text-gray-900 dark:text-zinc-100  group-hover:bg-gray-900 dark:group-hover:bg-zinc-100 group-hover:text-white dark:group-hover:text-black transition-all duration-300 shadow-sm">
                  <Mail size={24} strokeWidth={2} />
                </div>
                <span className="text-xs uppercase tracking-wide font-bold text-gray-900 dark:text-zinc-100 group-hover:underline transition-colors duration-300">
                  Email a Friend
                </span>
              </button>
            </div>

            {/* Email Modal */}
            {isEmailModalOpen && (
              <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-4">
                <div className="bg-white dark:bg-zinc-900 border-2 border-black dark:border-white p-6 md:p-8 w-full max-w-md relative shadow-2xl">

                  <button
                    onClick={() => setIsEmailModalOpen(false)}
                    className="absolute top-4 right-4 p-1 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
                  >
                    <X size={20} />
                  </button>

                  <h3 className="text-xl font-serif font-bold mb-6 text-center uppercase tracking-wide">Share Work</h3>

                  <form onSubmit={handleEmailShare} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-2">Your Name</label>
                      <input
                        type="text"
                        required
                        className="w-full border-b-2 border-gray-300 focus:border-black dark:focus:border-white bg-transparent outline-none py-2 transition-colors"
                        value={emailForm.senderName}
                        onChange={(e) => setEmailForm({ ...emailForm, senderName: e.target.value })}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-2">Friend&apos;s Email</label>
                      <input
                        type="email"
                        required
                        className="w-full border-b-2 border-gray-300 focus:border-black dark:focus:border-white bg-transparent outline-none py-2 transition-colors"
                        value={emailForm.friendEmail}
                        onChange={(e) => setEmailForm({ ...emailForm, friendEmail: e.target.value })}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-2">Message</label>
                      <textarea
                        className="w-full border-2 border-gray-200 focus:border-black dark:focus:border-white bg-transparent outline-none p-3 h-24 resize-none transition-colors text-sm"
                        value={emailForm.message}
                        onChange={(e) => setEmailForm({ ...emailForm, message: e.target.value })}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSendingEmail}
                      className="w-full bg-black dark:bg-white text-white dark:text-black py-3 font-bold uppercase tracking-widest hover:bg-gray-900 dark:hover:bg-gray-200 transition-colors disabled:opacity-50 mt-4"
                    >
                      {isSendingEmail ? "Sending..." : "Send Email"}
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>

          {/* --- RIGHT COLUMN: Details & Config --- */}
          <div className="lg:col-span-5 flex flex-col h-full">
            <div className="mb-4">
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white mb-2">{image.title}</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-3 leading-relaxed">
                {image.description}
              </p>
            </div>

            <div className="flex items-end gap-3 mb-8 border-b border-gray-100 dark:border-zinc-800 pb-6">
              {finalProduct ? (
                <div className="flex flex-col">
                  <span className="text-3xl font-bold text-gray-900 dark:text-white">
                    ${finalProduct.total_price.toFixed(2)}
                  </span>
                  <span className="text-xs text-green-600 dark:text-green-400 font-medium">In Stock • Ready to Ship</span>
                </div>
              ) : (
                <span className="text-2xl font-bold text-gray-400 dark:text-zinc-600">Configure to see price</span>
              )}
            </div>

            {orderForm && finalProduct ? (
              <div className="bg-gray-50 dark:bg-zinc-900 p-6 rounded-lg border dark:border-zinc-800">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold dark:text-white">Checkout</h2>
                  <Button variant="ghost" size="sm" onClick={() => setOrderForm(false)} className="dark:text-white dark:hover:bg-zinc-800">Back</Button>
                </div>
                <OrderForm
                  productSKU={finalProduct.sku}
                  Price={finalProduct.total_price}
                  productTitle={finalProduct.name}
                  onCancel={() => setOrderForm(false)}
                />
              </div>
            ) : (
              <div className="space-y-6 flex-grow">
                <div className="space-y-4">

                  {/* Product Type & Printful Selections */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {allTypes.length > 0 && (
                      <div className="space-y-1.5">
                        <Label className="text-xs uppercase font-bold text-gray-500 dark:text-gray-400">Product Type</Label>
                        <select
                          value={selections.type}
                          onChange={(e) => handleDropdownChange("type", e.target.value)}
                          className="w-full h-10 px-3 py-2 bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white dark:text-white"
                        >
                          <option value="" disabled>Select Type</option>
                          {allTypes.map((o) => (
                            <option key={o} value={o}>
                              {o}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {selections.type === "Other Products" && (
                      <>
                        <div className="space-y-1.5">
                          <Label className="text-xs uppercase font-bold text-gray-500 dark:text-gray-400">Category</Label>
                          <select
                            value={printfulSelections.categoryId}
                            onChange={(e) => handlePrintfulChange("categoryId", e.target.value)}
                            className="w-full h-10 px-3 py-2 bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white dark:text-white"
                          >
                            <option value="" disabled>Select Category</option>
                            {printfulCategories?.data?.result?.categories?.map((c: any) => (
                              <option key={c.id} value={String(c.id)}>
                                {c.title}
                              </option>
                            ))}
                          </select>
                        </div>

                        {printfulSelections.categoryId && (
                          <div className="space-y-1.5">
                            <Label className="text-xs uppercase font-bold text-gray-500 dark:text-gray-400">Product</Label>
                            <select
                              value={printfulSelections.productId}
                              onChange={(e) => handlePrintfulChange("productId", e.target.value)}
                              className="w-full h-10 px-3 py-2 bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white dark:text-white"
                            >
                              <option value="" disabled>Select Product</option>
                              {printfulProducts?.data?.result?.map((p: any) => (
                                <option key={p.id} value={String(p.id)}>
                                  {p.title}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                        {printfulSelections.productId && (
                          <div className="space-y-1.5">
                            <Label className="text-xs uppercase font-bold text-gray-500 dark:text-gray-400">Variant/Size</Label>
                            <select
                              value={printfulSelections.variantId}
                              onChange={(e) => handlePrintfulChange("variantId", e.target.value)}
                              className="w-full h-10 px-3 py-2 bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white dark:text-white"
                            >
                              <option value="" disabled>Select Variant</option>
                              {(printfulProductDetails?.data?.result?.product?.variants ||
                                printfulProductDetails?.data?.result?.variants)?.map((v: any) => (
                                  <option key={v.id} value={String(v.id)}>
                                    {v.name || v.size || `Variant ${v.id}`}
                                  </option>
                                ))
                              }
                            </select>
                          </div>
                        )}
                      </>
                    )}

                    {selections.type !== "Other Products" && selections.type && allMedia.length > 0 && (
                      <div className="space-y-1.5">
                        <Label className="text-xs uppercase font-bold text-gray-500 dark:text-gray-400">Media / Material</Label>
                        <select
                          value={selections.media}
                          onChange={(e) => handleDropdownChange("media", e.target.value)}
                          className="w-full h-10 px-3 py-2 bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white dark:text-white"
                        >
                          <option value="" disabled>Select Material</option>
                          {allMedia.map((o) => (
                            <option key={o} value={o}>
                              {o}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  {/* Secondary Selections for Finerworks */}
                  {selections.type !== "Other Products" && (allStyles.length > 0 || allCollections.length > 0) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {selections.media && allStyles.length > 0 && (
                        <div className="space-y-1.5">
                          <Label className="text-xs uppercase font-bold text-gray-500 dark:text-gray-400">Style</Label>
                          <select
                            value={selections.style}
                            onChange={(e) => handleDropdownChange("style", e.target.value)}
                            className="w-full h-10 px-3 py-2 bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white dark:text-white"
                          >
                            <option value="" disabled>Style</option>
                            {allStyles.map(o => <option key={o} value={o}>{o}</option>)}
                          </select>
                        </div>
                      )}
                      {selections.style && allCollections.length > 0 && (
                        <div className="space-y-1.5">
                          <Label className="text-xs uppercase font-bold text-gray-500 dark:text-gray-400">Size / Collection</Label>
                          <select
                            value={selections.collection}
                            onChange={(e) => handleDropdownChange("collection", e.target.value)}
                            className="w-full h-10 px-3 py-2 bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white dark:text-white"
                          >
                            <option value="" disabled>Select Size</option>
                            {allCollections.map(o => <option key={o} value={o}>{o}</option>)}
                          </select>
                        </div>
                      )}
                    </div>
                  )}

                  <Separator />

                  {/* Framing Options for Finerworks */}
                  {selections.type !== "Other Products" && (
                    <div className="space-y-4">
                      {allFrames.length > 0 && (
                        <div className="space-y-1.5">
                          <Label className="text-xs uppercase font-bold text-gray-500 dark:text-gray-400">Frame</Label>
                          <select
                            value={selections.frame}
                            onChange={(e) => handleDropdownChange("frame", e.target.value)}
                            className="w-full h-12 px-3 py-2 bg-white dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white dark:text-white"
                          >
                            <option value="" disabled>Choose Frame</option>
                            {allFrames.map(o => <option key={o} value={o}>{o}</option>)}
                          </select>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {allBaseMats.length > 0 && (
                          <div className="space-y-1.5">
                            <Label className="text-xs uppercase font-bold text-gray-500 dark:text-gray-400">Matting</Label>
                            <select
                              value={selections.baseMat}
                              onChange={(e) => handleDropdownChange("baseMat", e.target.value)}
                              className="w-full h-10 px-3 py-2 bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white dark:text-white"
                            >
                              <option value="" disabled>None</option>
                              {allBaseMats.map(o => <option key={o} value={o}>{o}</option>)}
                            </select>
                          </div>
                        )}
                        {allGlazings.length > 0 && (
                          <div className="space-y-1.5">
                            <Label className="text-xs uppercase font-bold text-gray-500 dark:text-gray-400">Glazing</Label>
                            <select
                              value={selections.glazing}
                              onChange={(e) => handleDropdownChange("glazing", e.target.value)}
                              className="w-full h-10 px-3 py-2 bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white dark:text-white"
                            >
                              <option value="" disabled>None</option>
                              {allGlazings.map(o => <option key={o} value={o}>{o}</option>)}
                            </select>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-6 mt-4 space-y-4">

                  {/* Quantity Selector */}
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-bold uppercase text-gray-500 dark:text-gray-400">Quantity</span>
                    <div className="flex items-center border border-gray-300 dark:border-zinc-700 h-10 w-32 bg-white dark:bg-zinc-800 rounded-sm">
                      <button
                        onClick={handleDecrement}
                        className="px-3 h-full flex items-center justify-center hover:bg-gray-100 dark:hover:bg-zinc-700 transition-colors text-gray-600 dark:text-gray-300 border-r border-gray-200 dark:border-zinc-700"
                        disabled={quantity <= 1}
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min="1"
                        value={quantity}
                        onChange={(e) => {
                          const val = parseInt(e.target.value);
                          setQuantity(isNaN(val) || val < 1 ? 1 : val);
                        }}
                        className="flex-1 w-full text-center font-bold text-gray-900 dark:text-white focus:outline-none h-full bg-transparent appearance-none"
                      />
                      <button
                        onClick={handleIncrement}
                        className="px-3 h-full flex items-center justify-center hover:bg-gray-100 dark:hover:bg-zinc-700 transition-colors text-gray-600 dark:text-gray-300 border-l border-gray-200 dark:border-zinc-700"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <button
                    className="w-full md:h-14 h-12 md:text-lg font-bold uppercase tracking-wide bg-black dark:bg-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200 text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    disabled={!finalProduct || isGeneratingMockup || (selections.type === "Other Products" && !printfulMockup)}
                    onClick={handleAddToCart}
                  >
                    {isGeneratingMockup && <Loader2 className="animate-spin w-5 h-5" />}
                    {isGeneratingMockup
                      ? "Generating Preview..."
                      : (finalProduct && !(selections.type === "Other Products" && !printfulMockup)
                        ? `Add to Cart - $${finalProduct.total_price.toFixed(2)}`
                        : "Select Options")
                    }
                  </button>

                  {!finalProduct && (
                    <p className="text-center text-xs text-red-400 mt-2">
                      Please finish selecting all options above
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2 mt-8 py-6 border-t border-gray-100 dark:border-zinc-800 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <Box className="w-6 h-6 text-gray-400 dark:text-gray-600" />
                    <span className="text-[10px] font-semibold text-gray-600 dark:text-gray-400 uppercase">Fast Shipping</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <ShieldCheck className="w-6 h-6 text-gray-400 dark:text-gray-600" />
                    <span className="text-[10px] font-semibold text-gray-600 dark:text-gray-400 uppercase">Premium Quality</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <RotateCcw className="w-6 h-6 text-gray-400 dark:text-gray-600" />
                    <span className="text-[10px] font-semibold text-gray-600 dark:text-gray-400 uppercase">Easy Returns</span>
                  </div>
                </div>

              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}