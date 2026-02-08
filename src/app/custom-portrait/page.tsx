
import PortraitCarousel from "@/components/CustomPortrait/PortraitCarousel";

import ArtCommissionAgreement from "@/components/CustomPortrait/ArtCommissionAgreement";
import CustomPortraitProcess from "@/components/CustomPortrait/CustomPortraitProcess";


const CustomPortrait = () => {
  return (
    <div>
      <CustomPortraitProcess />
      <div className="max-w-7xl mx-auto my-10 grid lg:grid-cols-2 grid-cols-1 gap-10 px-4">
        <PortraitCarousel />
        <div>
          <ArtCommissionAgreement />
        </div>
      </div>
    </div>
  );
};

export default CustomPortrait;
