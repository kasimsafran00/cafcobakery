import Image from "next/image";

/** CAFCO logo lockup: cropped wheat-C mark + Jaro wordmark, as in the Figma file. */
export function Logo() {
  return (
    <div className="flex items-center" aria-label="CAFCO">
      <div className="relative -mr-[3.86px] h-[61.79px] w-[45.05px] shrink-0 overflow-hidden">
        <Image
          src="/cafco-mark.png"
          alt=""
          width={66}
          height={62}
          priority
          className="absolute top-[-0.04%] left-[-20%] h-[100.08%] w-[145.71%] max-w-none"
        />
      </div>
      <span className="font-wordmark text-[33.47px] leading-none text-black">CAFCO</span>
    </div>
  );
}
