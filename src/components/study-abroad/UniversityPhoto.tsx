import { useState, type ReactNode } from "react";
import type { AbroadImage } from "@/api/abroadUniversities";
import { cleanCredit, monogram, needsCredit } from "@/lib/abroadUniversityView";

/**
 * University photos with their attribution. Third-party photos (Wikimedia
 * Commons and the like) always show "Photo: {credit}, {licence}" linked to
 * the source page: that is the licence condition, so the credit is part of the
 * component, not something a page can forget. Without a photo (or when it
 * fails to load) a brand gradient with the university's monogram takes its
 * place in the same box, so nothing shifts.
 */

/** Brand-adjacent gradients for the placeholder, picked by name so a university keeps its colour. */
const GRADIENTS = [
  "from-[#182452] via-[#24357A] to-[#2F43F2]",
  "from-[#0E1629] via-[#1B2B5E] to-[#3B5BDB]",
  "from-[#1E2A5A] via-[#2F43F2] to-[#6C7BF7]",
  "from-[#14213D] via-[#22406E] to-[#2F7AC2]",
  "from-[#1A1F4B] via-[#3A2F7A] to-[#5B4BD6]",
];

function gradientFor(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return GRADIENTS[h % GRADIENTS.length];
}

export function PhotoCredit({ image, className = "" }: { image: AbroadImage; className?: string }) {
  if (!needsCredit(image)) return null;
  const text = `Photo: ${[image.credit ? cleanCredit(image.credit) : null, image.license].filter(Boolean).join(", ")}`;
  return image.sourceUrl ? (
    <a
      href={image.sourceUrl}
      target="_blank"
      rel="noopener noreferrer nofollow"
      title={image.caption ?? text}
      className={`hover:underline ${className}`}
      onClick={(e) => e.stopPropagation()}
    >
      {text}
    </a>
  ) : (
    <span className={className}>{text}</span>
  );
}

export function PhotoPlaceholder({ name, size = "md" }: { name: string; size?: "md" | "lg" }) {
  return (
    <div
      aria-hidden
      data-testid="university-placeholder"
      className={`absolute inset-0 flex items-center justify-center bg-gradient-to-br ${gradientFor(name)}`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,255,255,0.18),transparent_55%)]" />
      <span
        className={`relative font-[Poppins] font-semibold tracking-[0.08em] text-white/85 ${
          size === "lg" ? "text-[56px] md:text-[80px]" : "text-[34px]"
        }`}
      >
        {monogram(name)}
      </span>
    </div>
  );
}

/**
 * A photo filling a positioned box (the caller sets the aspect ratio or
 * height). Lazy by default; the hero passes eager.
 */
export function UniversityPhoto({
  image,
  name,
  useThumb = false,
  eager = false,
  size = "md",
  children,
}: {
  image: AbroadImage | null | undefined;
  name: string;
  useThumb?: boolean;
  eager?: boolean;
  size?: "md" | "lg";
  /** Overlays (badges, gradient, title) drawn above the photo or placeholder. */
  children?: ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const src = image ? (useThumb && image.thumbUrl) || image.url : null;
  const showPhoto = Boolean(src) && !failed;
  return (
    <>
      {(!showPhoto || !loaded) && <PhotoPlaceholder name={name} size={size} />}
      {showPhoto && (
        <img
          src={src!}
          alt={image?.caption || `Campus of ${name}`}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={eager ? "high" : undefined}
          width={image?.width ?? undefined}
          height={image?.height ?? undefined}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-500 ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
      {children}
    </>
  );
}
