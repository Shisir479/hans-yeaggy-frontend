
import PortraitCarousel from "@/components/CustomPortrait/PortraitCarousel";

import ArtCommissionAgreement from "@/components/CustomPortrait/ArtCommissionAgreement";
import CustomPortraitProcess from "@/components/CustomPortrait/CustomPortraitProcess";


const CustomPortrait = () => {
  return (
    <div>
      <div className="max-w-7xl mx-auto mt-20 grid lg:grid-cols-2 grid-cols-1 gap-10">
        <PortraitCarousel />
        <div>
          <ArtCommissionAgreement />
        </div>
      </div>
      <CustomPortraitProcess />
    </div>
  );
};

export default CustomPortrait;
