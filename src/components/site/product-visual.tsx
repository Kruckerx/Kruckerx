import type { Product } from "@/lib/repo";

/** Foto oficial quando existir; caso contrário, espaço reservado indicando a foto pendente. */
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
    const isWebp = product.imageUrl.endsWith(".webp");
    const cutout = product.imageUrl.endsWith(".png"); // lanche com fundo transparente
    const base = product.imageUrl.replace(/\.webp$/, "");
    return (
      <div className={`relative ${className}`}>
        <img
          src={product.imageUrl}
          srcSet={isWebp ? `${base}-640.webp 640w, ${product.imageUrl} 1600w` : undefined}
          sizes={isWebp ? sizes : undefined}
          alt={product.name}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className={cutout ? "h-full w-full object-contain p-[6%] drop-shadow-[0_18px_24px_rgba(0,0,0,0.45)]" : "h-full w-full object-cover"}
        />
      </div>
    );
  }
  // Sem foto oficial: espaço reservado elegante, sem ilustração que pareça o produto real.
  return (
    <div className={`photo-slot relative flex flex-col items-center justify-center overflow-hidden text-center ${className}`} role="img" aria-label={`Foto oficial do ${product.name} pendente`}>
      <span className="display px-4 text-[clamp(1.4rem,4vw,2.4rem)] uppercase leading-[0.95] text-cream/85">{product.name}</span>
      {showTag && <span className="mt-3 text-[11px] tracking-wide text-cream/45">Foto oficial pendente</span>}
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
