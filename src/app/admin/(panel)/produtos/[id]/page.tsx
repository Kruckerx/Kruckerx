import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct, listCategories, listOptionGroups } from "@/lib/repo";
import { centsToInput } from "@/lib/money";
import { deleteProductAction } from "../../../actions";
import { ProductForm } from "./product-form";
import { PageTitle } from "@/components/admin/fields";
import { ConfirmButton } from "@/components/admin/form";

export default async function EditProduct({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ salvo?: string }> }) {
  const { id } = await params;
  const { salvo } = await searchParams;
  const isNew = id === "novo";
  const product = isNew ? null : (await getProduct(Number(id)));
  if (!isNew && !product) notFound();
  const categories = await listCategories();
  const groups = (await listOptionGroups()).map((g) => ({ id: g.id, name: g.name, count: g.options.length }));
  return (
    <>
      <Link href="/admin/produtos" className="text-sm text-cream/60 hover:text-cream">Voltar para produtos</Link>
      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <PageTitle>{product ? product.name : "Novo produto"}</PageTitle>
        {product && (
          <form action={deleteProductAction}>
            <input type="hidden" name="id" value={product.id} />
            <ConfirmButton label="Excluir produto" message={`Excluir ${product.name}? Essa ação não pode ser desfeita.`} />
          </form>
        )}
      </div>
      {salvo && <p className="mb-6 text-sm text-[#8BD17C]">Produto criado.</p>}
      <ProductForm
        product={
          product && {
            id: product.id,
            name: product.name,
            categoryId: product.categoryId,
            description: product.description,
            ingredients: product.ingredients.join("\n"),
            price: centsToInput(product.priceCents),
            kind: product.kind,
            pricingMode: product.pricingMode,
            comboSlots: product.comboSlots.map((s) => `${s.label}: ${s.categories.join(", ")}`).join("\n"),
            available: product.available,
            featured: product.featured,
            needsReview: product.needsReview,
            sort: product.sort,
            imageUrl: product.imageUrl,
            groupIds: product.groupIds,
          }
        }
        categories={categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug }))}
        groups={groups}
      />
    </>
  );
}
