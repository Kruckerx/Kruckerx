import { BurgerStack, layersFromIngredients } from "./burger-art";
import type { Product } from "@/lib/repo";

/** Foto oficial quando existir; caso contrário, ilustração provisória sinalizada. */
export function ProductVisual({
  product,
  className = "",
  sizes = "(max-width: 768px) 90vw, 40vw",
  showTag = true,
  priority = false,
}: {
  product: Product;
  className?: string;
  sizes?: string;
  showTag?: boolean;
  priority?: boolean;
}) {
  if (product.imageUrl) {
    const base = product.imageUrl.replace(/\.webp$/, "");
    return (
      <div className={`relative ${className}`}>
        <img
          src={product.imageUrl}
          srcSet={`${base}-640.webp 640w, ${product.imageUrl} 1600w`}
          sizes={sizes}
          alt={product.name}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className="h-full w-full object-cover"
        />
      </div>
    );
  }
  const isBurger = ["new-burgers", "originals", "monte-o-seu"].includes(product.categorySlug);
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {isBurger ? (
        <BurgerStack layers={layersFromIngredients(product.ingredients, product.name)} label={`Ilustração do ${product.name}`} className="w-[78%]" />
      ) : (
        <div className="display text-[clamp(3rem,10vw,7rem)] text-ember/90 select-none" aria-hidden="true">
          {product.name.replace(/^iFome\s+/i, "").split(" ").map((w) => w[0]).join("").slice(0, 3)}
        </div>
      )}
      {showTag && <PlaceholderTag />}
    </div>
  );
}

export function PlaceholderTag({ className = "" }: { className?: string }) {
  return (
    <span className={`absolute bottom-3 left-3 rounded-full bg-black/55 px-3 py-1 text-[11px] text-cream/70 backdrop-blur ${className}`}>
      Ilustração provisória. Foto oficial em breve.
    </span>
  );
}
