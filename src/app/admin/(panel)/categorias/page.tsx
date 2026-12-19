import { listCategories, listProducts } from "@/lib/repo";
import { deleteCategoryAction, saveCategoryAction } from "../../actions";
import { ActionForm, ConfirmButton } from "@/components/admin/form";
import { Check, Field, PageTitle, Panel } from "@/components/admin/fields";

const SECTIONS: [string, string][] = [
  ["new", "New Burgers (trilho horizontal)"],
  ["originals", "Lista editorial"],
  ["combos", "Combos"],
  ["special", "Destaque especial"],
  ["sides", "Acompanhamentos"],
  ["drinks", "Bebidas"],
  ["build", "Monte o seu"],
];

function CategoryFields({ c }: { c?: { id: number; name: string; section: string; sort: number; active: boolean } }) {
  return (
    <>
      {c && <input type="hidden" name="id" value={c.id} />}
      <div className="grid gap-4 md:grid-cols-[2fr_2fr_1fr]">
        <Field label="Nome"><input name="name" defaultValue={c?.name} required className="field" /></Field>
        <Field label="Seção no site">
          <select name="section" defaultValue={c?.section ?? "originals"} className="field">
            {SECTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </Field>
        <Field label="Ordem"><input name="sort" type="number" defaultValue={c?.sort ?? 0} className="field" /></Field>
      </div>
      <Check name="active" label="Visível no site" defaultChecked={c?.active ?? true} />
    </>
  );
}

export default async function CategoriesPage() {
  const cats = await listCategories();
  const products = await listProducts();
  return (
    <>
      <PageTitle sub="Organize o cardápio. Categorias com produtos não podem ser excluídas.">Categorias</PageTitle>
      <div className="space-y-5">
        {cats.map((c) => {
          const n = products.filter((p) => p.categoryId === c.id).length;
          return (
            <Panel
              key={c.id}
              title={c.name}
              actions={
                n === 0 ? (
                  <form action={deleteCategoryAction}>
                    <input type="hidden" name="id" value={c.id} />
                    <ConfirmButton label="Excluir" message={`Excluir a categoria ${c.name}?`} />
                  </form>
                ) : (
                  <span className="text-sm text-cream/50">{n} produtos · slug: {c.slug}</span>
                )
              }
            >
              <ActionForm action={saveCategoryAction}><CategoryFields c={c} /></ActionForm>
            </Panel>
          );
        })}
        <Panel title="Nova categoria">
          <ActionForm action={saveCategoryAction} submitLabel="Criar categoria" resetOnSuccess><CategoryFields /></ActionForm>
        </Panel>
      </div>
    </>
  );
}
