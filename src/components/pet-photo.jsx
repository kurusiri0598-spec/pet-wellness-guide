import { BookOpenCheck, HeartPulse, PawPrint, ShieldCheck, Stethoscope } from "lucide-react";

/** The six pet photos, served from /public/assets. */
export const PET_PHOTOS = {
  dogGolden: "/assets/dog-golden.jpg",
  dogJump: "/assets/dog-jump.jpg",
  dogPug: "/assets/dog-pug.jpg",
  catTabby: "/assets/cat-tabby.jpg",
  catGreen: "/assets/cat-green.jpg",
  catWhite: "/assets/cat-white.jpg",
};

/** Rounded clay photo frame around a pet image. */
export function PetPhoto({ src, alt, className = "size-16", shape = "circle", imgClassName = "" }) {
  const radius = shape === "circle" ? "rounded-full" : "rounded-[1.4rem]";
  return (
    <span className={`clay-photo inline-block overflow-hidden bg-white/80 p-1 ${radius} ${className}`}>
      <img
        src={src}
        alt={alt}
        draggable={false}
        loading="lazy"
        className={`size-full object-cover ${radius} ${imgClassName}`}
      />
    </span>
  );
}

export { BookOpenCheck, HeartPulse, PawPrint, ShieldCheck, Stethoscope };
