"use client";
import React from "react";

const CustomPortraitAgreement = () => {
  return (
    <div
      id="agreement-section"
      className="h-full flex flex-col pb-6 lg:pl-10 lg:pb-10 bg-white dark:bg-zinc-950 transition-colors duration-300"
    >
      {/* Top Divider */}
      <div className="relative w-full h-[1px] bg-black dark:bg-white">
        <div className="absolute left-1/2 -translate-x-1/2 top-2 w-[1px] h-8 bg-black dark:bg-white" />
      </div>

      {/* Header */}
      <div className="text-center mt-12 mb-6">
        <h2 className="text-3xl md:text-[32px] italic text-black dark:text-white mb-3 tracking-tight">
          COMMISSION AGREEMENT
        </h2>
        <div className="flex items-center justify-center gap-3 mt-1 mb-5">
          <div className="w-10 h-px bg-gray-400 dark:bg-gray-500" />
          <div className="w-1.5 h-1.5 bg-black dark:bg-white rotate-45" />
          <div className="w-10 h-px bg-gray-400 dark:bg-gray-500" />
        </div>
        <p className="text-gray-500 dark:text-zinc-400 text-xs tracking-wide font-light">
          Please review all terms carefully before proceeding
        </p>
      </div>

      {/* Terms Scroll Box */}
      <div className="overflow-y-scroll overflow-x-hidden p-4 md:p-6 lg:p-8 border border-black dark:border-zinc-500 bg-white dark:bg-zinc-900 shadow-sm relative h-[450px] lg:h-[480px] xl:h-[550px]">
        <p className="mb-8 text-gray-700 dark:text-zinc-300 text-[14px] leading-relaxed">
          This agreement (the &ldquo;Agreement&rdquo;) is made and entered into as of the date
          of submission by the customer (the &ldquo;Client&rdquo;) on{" "}
          <span className="font-bold text-black dark:text-white">www.hansyaeggy.com</span>{" "}
          (the &ldquo;Website&rdquo;), for the creation of custom artwork by{" "}
          <span className="font-bold text-black dark:text-white">Hans Yaeggy</span>{" "}
          (the &ldquo;Artist&rdquo;).
        </p>

        <ol className="list-none space-y-7 md:space-y-8">
          {/* 1 */}
          <li className="border-l-[1.5px] border-black dark:border-white pl-5">
            <h3 className="flex items-baseline font-black text-[17px] md:text-lg text-black dark:text-white font-serif tracking-wide">
              <span className="w-8 shrink-0">1.</span>
              <span>Scope of Work</span>
            </h3>
            <div className="ml-8 mt-2 md:mt-3">
              <p className="text-gray-600 dark:text-zinc-400 text-[14.5px] leading-relaxed">
                The Client may submit a picture or design to the Artist for consideration. The
                Artist reserves the sole right to accept or decline any project, without
                obligation to provide an explanation.
              </p>
            </div>
          </li>

          {/* 2 */}
          <li className="border-l-[1.5px] border-black dark:border-white pl-5">
            <h3 className="flex items-baseline font-black text-[17px] md:text-lg text-black dark:text-white font-serif tracking-wide">
              <span className="w-8 shrink-0">2.</span>
              <span>Timeline</span>
            </h3>
            <div className="ml-8 mt-2 md:mt-3">
              <p className="text-gray-600 dark:text-zinc-400 text-[14.5px] leading-relaxed">
                The Artist will complete the artwork within one to three months, depending
                on the complexity and current workload. This timeline is an estimate and
                may be subject to change with notice.
              </p>
            </div>
          </li>

          {/* 3 */}
          <li className="border-l-[1.5px] border-black dark:border-white pl-5">
            <h3 className="flex items-baseline font-black text-[17px] md:text-lg text-black dark:text-white font-serif tracking-wide">
              <span className="w-8 shrink-0">3.</span>
              <span>Pricing & Payment</span>
            </h3>
            <div className="ml-8 mt-2 md:mt-3">
              <ul className="space-y-3 text-gray-600 dark:text-zinc-400 text-[14.5px]">
                <li className="flex items-start">
                  <span className="font-bold text-black dark:text-white w-8 shrink-0 pt-[1px]">3.1</span>
                  <span className="leading-relaxed">Price is agreed upon in writing before any work begins.</span>
                </li>
                <li className="flex items-start">
                  <span className="font-bold text-black dark:text-white w-8 shrink-0 pt-[1px]">3.2</span>
                  <span className="leading-relaxed">50% non-refundable deposit is required upfront; remaining 50% upon completion.</span>
                </li>
                <li className="flex items-start">
                  <span className="font-bold text-black dark:text-white w-8 shrink-0 pt-[1px]">3.3</span>
                  <span className="leading-relaxed">If unsatisfied, the Client is not obligated to pay the remaining balance, but forfeits the deposit and all rights to the artwork.</span>
                </li>
              </ul>
            </div>
          </li>

          {/* 4 */}
          <li className="border-l-[1.5px] border-black dark:border-white pl-5">
            <h3 className="flex items-baseline font-black text-[17px] md:text-lg text-black dark:text-white font-serif tracking-wide">
              <span className="w-8 shrink-0">4.</span>
              <span>Copyright & Ownership</span>
            </h3>
            <div className="ml-8 mt-2 md:mt-3">
              <p className="text-gray-600 dark:text-zinc-400 text-[14.5px] leading-relaxed">
                The Artist retains all rights to the completed artwork including reproduction
                and distribution rights. The Client receives a physical or digital copy but
                does not gain any copyright or reproduction rights.
              </p>
            </div>
          </li>

          {/* 5 */}
          <li className="border-l-[1.5px] border-black dark:border-white pl-5">
            <h3 className="flex items-baseline font-black text-[17px] md:text-lg text-black dark:text-white font-serif tracking-wide">
              <span className="w-8 shrink-0">5.</span>
              <span>Submission Guidelines</span>
            </h3>
            <div className="ml-8 mt-2 md:mt-3">
              <ul className="space-y-3 text-gray-600 dark:text-zinc-400 text-[14.5px]">
                <li className="flex items-start">
                  <span className="font-bold text-black dark:text-white w-8 shrink-0 pt-[1px]">5.1</span>
                  <span className="leading-relaxed">Submitted images must not infringe on third-party intellectual property rights.</span>
                </li>
                <li className="flex items-start">
                  <span className="font-bold text-black dark:text-white w-8 shrink-0 pt-[1px]">5.2</span>
                  <span className="leading-relaxed">The Artist reserves the right to decline any submission at their sole discretion.</span>
                </li>
              </ul>
            </div>
          </li>

          {/* 6 */}
          <li className="border-l-[1.5px] border-black dark:border-white pl-5">
            <h3 className="flex items-baseline font-black text-[17px] md:text-lg text-black dark:text-white font-serif tracking-wide">
              <span className="w-8 shrink-0">6.</span>
              <span>Termination</span>
            </h3>
            <div className="ml-8 mt-2 md:mt-3">
              <p className="text-gray-600 dark:text-zinc-400 text-[14.5px] leading-relaxed">
                The Artist may terminate this Agreement if the Client breaches any terms or
                if unforeseen circumstances arise. In such cases, the deposit is non-refundable.
              </p>
            </div>
          </li>

          {/* 7 */}
          <li className="border-l-[1.5px] border-black dark:border-white pl-5">
            <h3 className="flex items-baseline font-black text-[17px] md:text-lg text-black dark:text-white font-serif tracking-wide">
              <span className="w-8 shrink-0">7.</span>
              <span>Limitation of Liability</span>
            </h3>
            <div className="ml-8 mt-2 md:mt-3">
              <p className="text-gray-600 dark:text-zinc-400 text-[14.5px] leading-relaxed">
                The Artist is not liable for delays or inability to complete artwork due to
                circumstances beyond their control, including acts of God, illness, or supply
                chain issues.
              </p>
            </div>
          </li>

          {/* 8 */}
          <li className="border-l-[1.5px] border-black dark:border-white pl-5">
            <h3 className="flex items-baseline font-black text-[17px] md:text-lg text-black dark:text-white font-serif tracking-wide">
              <span className="w-8 shrink-0">8.</span>
              <span>Entire Agreement</span>
            </h3>
            <div className="ml-8 mt-2 md:mt-3">
              <p className="text-gray-600 dark:text-zinc-400 text-[14.5px] leading-relaxed">
                This Agreement constitutes the entire understanding between the Artist and
                Client. By submitting a request and paying the initial deposit, the Client
                acknowledges and agrees to all terms outlined herein.
              </p>
            </div>
          </li>
        </ol>
      </div>
    </div>
  );
};

export default CustomPortraitAgreement;