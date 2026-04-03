"use client";
import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useGetSliderImagesQuery } from "@/lib/redux/api/settingsApi";
const autoPlayInterval = 5000;

const showControls = true;

interface BannerSliderProps {
  images?: string[];
}

const ArtCarousel: React.FC<BannerSliderProps> = ({ images }) => {
  const { data, isLoading } = useGetSliderImagesQuery(undefined, {
    skip: !!images,
  });

  const sliderImages =
    images && images.length > 0 ? images : data?.data?.sliderImages || [];
  const displayImages = sliderImages.map((src, index) => ({
    id: `${src}-${index}`,
    src,
    alt: `Slide ${index + 1}`,
  }));

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  const goToPrevious = useCallback(() => {
    setCurrentIndex((prevIndex) =>
      prevIndex === 0 ? displayImages.length - 1 : prevIndex - 1,
    );
  }, [displayImages.length]);

  const goToNext = useCallback(() => {
    setCurrentIndex((prevIndex) =>
      prevIndex === displayImages.length - 1 ? 0 : prevIndex + 1,
    );
  }, [displayImages.length]);

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  // Auto-play functionality
  useEffect(() => {
    if (!isAutoPlaying || isHovered) return;
    const interval = setInterval(() => {
      goToNext();
    }, autoPlayInterval);
    return () => clearInterval(interval);
  }, [isAutoPlaying, isHovered, goToNext]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") goToPrevious();
      if (e.key === "ArrowRight") goToNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goToPrevious, goToNext]);

  return (
    <div
      className="relative w-full aspect-video max-h-[300px] sm:max-h-[400px] md:max-h-[500px] lg:max-h-[650px] xl:max-h-[750px] overflow-hidden group bg-black"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Slides Container */}
      <div className="relative w-full h-full" style={{ perspective: "1000px", WebkitPerspective: "1000px" }}>
        {displayImages.map((image, index) => (
          <div
            key={image.id}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
              index === currentIndex
                ? "opacity-100 z-10"
                : "opacity-0 z-0 pointer-events-none"
            }`}
            style={{
              visibility: index === currentIndex ? "visible" : "hidden",
              WebkitBackfaceVisibility: "hidden",
              backfaceVisibility: "hidden",
              WebkitTransform: "translate3d(0, 0, 0)",
              transform: "translate3d(0, 0, 0)",
            }}
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              className="object-cover"
              draggable={false}
              priority={index === 0}
            />
          </div>
        ))}
      </div>

      {/* Navigation Controls */}
      {showControls && (
        <>
          <button
            onClick={goToPrevious}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-1 md:p-3 bg-white/20 hover:bg-white/40 backdrop-blur-sm text-white transition-all duration-300 opacity-0 group-hover:opacity-100 transform -translate-x-4 group-hover:translate-x-0 shadow-lg"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={goToNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-1 md:p-3 bg-white/20 hover:bg-white/40 backdrop-blur-sm text-white  transition-all duration-300 opacity-0 group-hover:opacity-100 transform translate-x-4 group-hover:translate-x-0 shadow-lg"
            aria-label="Next slide"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </>
      )}

      {/* Auto-play Toggle */}
      <button
        onClick={() => setIsAutoPlaying(!isAutoPlaying)}
        className="absolute top-4 right-4 z-20 p-1 md:p-3 bg-white/20 hover:bg-white/40 backdrop-blur-sm text-white  transition-all duration-300 opacity-0 group-hover:opacity-100 shadow-lg"
        aria-label={isAutoPlaying ? "Pause autoplay" : "Start autoplay"}
      >
        {isAutoPlaying ? (
          <Pause className="w-5 h-5" />
        ) : (
          <Play className="w-5 h-5" />
        )}
      </button>

      {/* Indicators */}

      {/* Progress Bar */}
      {/* <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-white/20 z-20">
        <div
          className="h-full bg-[#00000079] transition-all duration-300 ease-linear"
          style={{
            width: isAutoPlaying && !isHovered ? "100%" : "0%",
            transition:
              isAutoPlaying && !isHovered
                ? `width ${autoPlayInterval}ms linear`
                : "width 0.3s",
          }}
        />
      </div> */}
    </div>
  );
};

export default ArtCarousel;
