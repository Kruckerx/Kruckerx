"use client";

import { useEffect, useState } from "react";
import { saveProductAction } from "../../../actions";
import { ActionForm } from "@/components/admin/form";
import { Check, Field, Panel } from "@/components/admin/fields";

type P = {
  id: number; name: string; categoryId: number; description: string; ingredients: string; price: string;
  kind: string; pricingMode: string; comboSlots: string; available: boolean; featured: boolean; needsReview: boolean;
  sort: number; imageUrl: string | null; groupIds: number[];
};

export function ProductForm({
  product,
  categories,
  groups,
}: {
  product: P | null;
  categories: { id: number; name: string; slug: string }[];
  groups: { id: number; name: string; count: number }[];
}) {
  const [kind, setKind] = useState(product?.kind ?? "item");
  const [preview, setPreview] = useState<string | null>(product?.imageUrl ?? null);
  // depois de salvar, mostra a foto otimizada que ficou no servidor
  useEffect(() => setPreview(product?.imageUrl ?? null), [product?.imageUrl]);
  return (
    <ActionForm action={saveProductAction} multipart className="space-y-6" submitLabel="Salvar produto">
      {product && <input type="hidden" name="id" value={product.id} />}
      <Panel title="Informações">
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Nome">
            <input name="name" required defaultValue={product?.name} className="field" />
          </Field>
          <Field label="Categoria">
            <select name="categoryId" defaultValue={product?.categoryId} className="field" required>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </Field>
          <div className="md:col-span-2">
            <Field label="Descrição" hint="Use o texto do cardápio oficial.">
              <textarea name="description" defaultValue={product?.description} className="field min-h-28" maxLength={600} />
            </Field>
          </div>
          <Field label="Ingredientes (um por linha)" hint="O cliente pode tirar qualquer um deles ao pedir. Também definem a ilustração provisória.">
            <textarea name="ingredients" defaultValue={product?.ingredients} className="field min-h-40" />
          </Field>
          <div className="space-y-5">
            <Field label="Preço (R$)" hint="Deixe vazio enquanto não houver preço: o produto aparece como “Valor em breve”.">
              <input name="price" inputMode="decimal" placeholder="29,90" defaultValue={product?.price} className="field" />
            </Field>
            <Field label="Ordem de exibição">
              <input name="sort" type="number" defaultValue={product?.sort ?? 0} className="field" />
            </Field>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-x-8">
          <Check name="available" label="Disponível para pedido" defaultChecked={product?.available ?? true} />
          <Check name="featured" label="Destaque" defaultChecked={product?.featured} />
          <Check name="needsReview" label="Marcar como “a completar”" defaultChecked={product?.needsReview} />
        </div>
      </Panel>

      <Panel title="Foto">
        <div className="flex flex-wrap items-start gap-6">
          <div className="grid h-40 w-40 place-items-center overflow-hidden rounded-2xl bg-coal text-xs text-cream/40">
            {preview ? <img src={preview} alt="" className="h-full w-full object-cover" /> : "Sem foto: o site usa a ilustração provisória"}
          </div>
          <div className="space-y-3">
            <input
              type="file"
              name="image"
              accept="image/jpeg,image/png,image/webp,image/heic,image/avif"
              className="block text-sm text-cream/70 file:mr-4 file:rounded-full file:border-0 file:bg-cream file:px-4 file:py-2 file:text-coal"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setPreview(URL.createObjectURL(f));
              }}
            />
            <p className="text-xs text-cream/45">JPG, PNG, WebP ou HEIC até 10 MB. A foto é otimizada automaticamente.</p>
            {product?.imageUrl && <Check name="removeImage" label="Remover foto atual" />}
          </div>
        </div>
      </Panel>

      <Panel title="Tipo e montagem">
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Tipo">
            <select name="kind" value={kind} onChange={(e) => setKind(e.target.value)} className="field">
              <option value="item">Produto</option>
              <option value="combo">Combo</option>
              <option value="build">Monte o seu</option>
            </select>
          </Field>
          <Field label="Preço do item" hint="“Soma” calcula o valor pelas escolhas do cliente.">
            <select name="pricingMode" defaultValue={product?.pricingMode ?? "fixed"} className="field">
              <option value="fixed">Preço fixo</option>
              <option value="sum">Soma das escolhas</option>
            </select>
          </Field>
          {kind === "combo" && (
            <div className="md:col-span-2">
              <Field
                label="Itens do combo (um por linha)"
                hint={<>Formato <code>Rótulo: slug-da-categoria</code>. Categorias: {categories.map((c) => c.slug).join(", ")}. Deixe vazio se o combo for fixo.</>}
              >
                <textarea name="comboSlots" defaultValue={product?.comboSlots} className="field min-h-28 font-mono text-sm" placeholder={"Burger: new-burgers, originals\nBatata: batatas"} />
              </Field>
            </div>
          )}
        </div>
        <fieldset className="mt-6">
          <legend className="label">Grupos de adicionais deste produto</legend>
          <div className="flex flex-wrap gap-x-8">
            {groups.map((g) => (
              <label key={g.id} className="flex min-h-11 items-center gap-3">
                <input type="checkbox" name="groupIds" value={g.id} defaultChecked={product?.groupIds.includes(g.id)} className="h-5 w-5 accent-[#FF6B24]" />
                <span className="text-sm text-cream">{g.name} <span className="text-cream/40">({g.count})</span></span>
              </label>
            ))}
          </div>
        </fieldset>
      </Panel>
    </ActionForm>
  );
}
