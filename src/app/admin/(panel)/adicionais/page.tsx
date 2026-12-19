import { listOptionGroups, listProducts } from "@/lib/repo";
import { centsToInput } from "@/lib/money";
import { deleteGroupAction, deleteOptionAction, saveGroupAction, saveOptionAction } from "../../actions";
import { ActionForm, ConfirmButton } from "@/components/admin/form";
import { Check, Field, PageTitle, Panel } from "@/components/admin/fields";

export default async function OptionsPage() {
  const groups = await listOptionGroups();
  const products = await listProducts();
  return (
    <>
      <PageTitle sub="Pães, carnes, queijos, complementos, molhos e batatas. Uma opção só aparece no site depois de ter preço (use 0,00 para sem custo). Vincule os grupos aos produtos na tela de cada produto.">
        Adicionais
      </PageTitle>
      <div className="space-y-6">
        {groups.map((g) => {
          const used = products.filter((p) => p.groupIds.includes(g.id)).map((p) => p.name);
          return (
            <Panel
              key={g.id}
              title={g.name}
              actions={
                <form action={deleteGroupAction}>
                  <input type="hidden" name="id" value={g.id} />
                  <ConfirmButton label="Excluir grupo" message={`Excluir o grupo ${g.name} e todas as opções?`} />
                </form>
              }
            >
              <p className="mb-4 text-sm text-cream/50">Usado em: {used.length ? used.join(", ") : "nenhum produto"}</p>
              <details className="mb-6">
                <summary className="cursor-pointer text-sm text-cream/70">Regras do grupo</summary>
                <ActionForm action={saveGroupAction} className="mt-4">
                  <input type="hidden" name="id" value={g.id} />
                  <div className="grid gap-4 md:grid-cols-4">
                    <Field label="Nome"><input name="name" defaultValue={g.name} className="field" /></Field>
                    <Field label="Mínimo"><input name="minSelect" type="number" min={0} defaultValue={g.minSelect} className="field" /></Field>
                    <Field label="Máximo"><input name="maxSelect" type="number" min={1} defaultValue={g.maxSelect} className="field" /></Field>
                    <Field label="Ordem"><input name="sort" type="number" defaultValue={g.sort} className="field" /></Field>
                  </div>
                  <Check name="allowQty" label="Permitir mais de uma unidade da mesma opção" defaultChecked={g.allowQty} />
                </ActionForm>
              </details>

              <ul className="space-y-3">
                {g.options.map((o) => (
                  <li key={o.id} className="rounded-2xl border border-white/5 p-4">
                    <ActionForm action={saveOptionAction}>
                      <input type="hidden" name="id" value={o.id} />
                      <input type="hidden" name="groupId" value={g.id} />
                      <div className="grid gap-4 md:grid-cols-[2fr_1fr_1fr]">
                        <Field label="Opção"><input name="name" defaultValue={o.name} className="field" /></Field>
                        <Field label="Preço adicional (R$)" hint={o.priceCents == null ? "Sem preço: oculto no site" : undefined}>
                          <input name="price" inputMode="decimal" defaultValue={centsToInput(o.priceCents)} placeholder="a definir" className="field" />
                        </Field>
                        <Field label="Ordem"><input name="sort" type="number" defaultValue={o.sort} className="field" /></Field>
                      </div>
                      <Check name="available" label="Disponível" defaultChecked={o.available} />
                    </ActionForm>
                    <form action={deleteOptionAction} className="mt-3">
                      <input type="hidden" name="id" value={o.id} />
                      <ConfirmButton label="Excluir opção" message={`Excluir ${o.name}?`} tone="ghost" />
                    </form>
                  </li>
                ))}
              </ul>
              <div className="mt-5 rounded-2xl border border-dashed border-white/15 p-4">
                <ActionForm action={saveOptionAction} submitLabel="Adicionar opção" resetOnSuccess>
                  <input type="hidden" name="groupId" value={g.id} />
                  <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
                    <Field label="Nova opção"><input name="name" className="field" /></Field>
                    <Field label="Preço adicional (R$)"><input name="price" inputMode="decimal" placeholder="0,00" className="field" /></Field>
                  </div>
                  <Check name="available" label="Disponível" defaultChecked />
                </ActionForm>
              </div>
            </Panel>
          );
        })}
        <Panel title="Novo grupo">
          <ActionForm action={saveGroupAction} submitLabel="Criar grupo" resetOnSuccess>
            <div className="grid gap-4 md:grid-cols-3">
              <Field label="Nome"><input name="name" className="field" placeholder="Ex.: Batata" /></Field>
              <Field label="Mínimo"><input name="minSelect" type="number" min={0} defaultValue={0} className="field" /></Field>
              <Field label="Máximo"><input name="maxSelect" type="number" min={1} defaultValue={1} className="field" /></Field>
            </div>
            <Check name="allowQty" label="Permitir mais de uma unidade da mesma opção" />
          </ActionForm>
        </Panel>
      </div>
    </>
  );
}
