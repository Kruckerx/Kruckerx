import Link from "next/link";
import { listCategories, listProducts } from "@/lib/repo";
import { formatBRL } from "@/lib/money";
import { toggleProductAction } from "../../actions";
import { PageTitle } from "@/components/admin/fields";

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ filtro?: string }> }) {
  const { filtro } = await searchParams;
  const cats = await listCategories();
  let products = await listProducts();
  if (filtro === "revisar") products = products.filter((p) => p.needsReview);
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle sub="Preços, fotos, descrições e disponibilidade. As mudanças aparecem no site na hora.">Produtos</PageTitle>
        <Link href="/admin/produtos/novo" className="btn btn-primary">Novo produto</Link>
      </div>
      <div className="mb-6 flex gap-2 text-sm">
        <Link href="/admin/produtos" className={`rounded-full border px-4 py-2 ${!filtro ? "border-ember text-cream" : "border-white/15 text-cream/60"}`}>Todos</Link>
        <Link href="/admin/produtos?filtro=revisar" className={`rounded-full border px-4 py-2 ${filtro === "revisar" ? "border-ember text-cream" : "border-white/15 text-cream/60"}`}>A completar</Link>
      </div>
      <div className="space-y-10">
        {cats.map((c) => {
          const items = products.filter((p) => p.categoryId === c.id);
          if (!items.length) return null;
          return (
            <section key={c.id}>
              <h2 className="display-wide mb-3 text-lg text-cream/70">{c.name}</h2>
              <ul className="divide-y divide-white/5 overflow-hidden rounded-[20px] border border-white/10 bg-graphite">
                {items.map((p) => (
                  <li key={p.id} className="flex flex-wrap items-center gap-4 p-4">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-coal">
                      {p.imageUrl ? <img src={p.imageUrl.replace(/\.webp$/, "-640.webp")} alt="" className="h-full w-full object-cover" /> : <span className="grid h-full place-items-center text-[10px] text-cream/40">sem foto</span>}
                    </div>
                    <Link href={`/admin/produtos/${p.id}`} className="min-w-0 flex-1">
                      <p className="font-semibold text-cream">{p.name}</p>
                      <p className="text-sm text-cream/50">
                        {p.priceCents != null ? formatBRL(p.priceCents) : p.pricingMode === "sum" ? "Soma das escolhas" : "Sem preço"}
                        {p.needsReview && <span className="ml-2 rounded-full bg-ember/15 px-2 py-0.5 text-xs text-ember">a completar</span>}
                      </p>
                    </Link>
                    <form action={toggleProductAction}>
                      <input type="hidden" name="id" value={p.id} />
                      <button className={`min-h-10 rounded-full border px-4 text-sm ${p.available ? "border-[#8BD17C]/40 text-[#8BD17C]" : "border-white/15 text-cream/50"}`}>
                        {p.available ? "Disponível" : "Indisponível"}
                      </button>
                    </form>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
