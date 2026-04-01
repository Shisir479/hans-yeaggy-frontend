import BannerSlider from "@/components/home/BannerSlider";
import FileImageFormFineWork from "@/components/features/FileImageFormFineWork";
// import MasonaryGrid from "@/components/gallery/DomeGallery";
import AboutUs from "@/components/home/AboutUs";
import PricingTestimonials from "@/components/features/PricingTestimonials";
import NewsSection from "@/components/home/NewsSection";
import DomeGallery from "@/components/gallery/DomeGallery";

async function getSliderImages() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/settings/slider-images`, {
      next: { revalidate: 0 } // Always fetch fresh data
    });

    if (!res.ok) return [];

    const data = await res.json();
    return data?.data?.sliderImages || [];
  } catch (error) {
    console.error("Error fetching slider images:", error);
    return [];
  }
}

async function getFinerworksImages() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/finerworks/images/list`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        library: {
          name: "inventory",
          session_id: "123456789",
          account_key: "dc9e5410-0107-441a-92eb-6a4fd1c34c79",
          site_id: 2,
        },
        page_number: 1,
        per_page: 3,
        list_products: true
      }),
      next: { revalidate: 0 } // Always fetch fresh data
    });

    if (!res.ok) return [];
    const data = await res.json();
    return data?.data?.images || [];
  } catch (error) {
    console.error("Error fetching Finerworks images:", error);
    return [];
  }
}

export default async function HomePage() {
  const sliderImages = await getSliderImages();
  console.log("sliderImages", sliderImages);
  const finerworksImages = await getFinerworksImages();

  return (
    <div>
      <BannerSlider images={sliderImages} />
      <DomeGallery />
      <FileImageFormFineWork initialImages={finerworksImages} />
      <AboutUs />
      <PricingTestimonials />
      <NewsSection />
    </div>
  );
}
