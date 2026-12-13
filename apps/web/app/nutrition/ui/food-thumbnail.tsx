import { Utensils } from "lucide-react";
import { useState } from "react";

type FoodThumbnailProps = {
  src: string | null;
  alt: string;
  size?: number;
};

export function FoodThumbnail({ src, alt, size = 44 }: FoodThumbnailProps) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={alt}
        loading="lazy"
        width={size}
        height={size}
        onError={() => setFailed(true)}
        style={{ width: size, height: size }}
        className="shrink-0 rounded-xl border border-slate-900/[0.08] bg-white object-cover"
      />
    );
  }

  return (
    <div
      style={{ width: size, height: size }}
      aria-hidden="true"
      className="flex shrink-0 items-center justify-center rounded-xl border border-slate-900/[0.06] bg-white text-[#94a3b8]"
    >
      <Utensils size={Math.round(size * 0.42)} strokeWidth={1.75} />
    </div>
  );
}
