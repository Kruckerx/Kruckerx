import { getSettings, listZones } from "@/lib/repo";
import { centsToInput } from "@/lib/money";
import { deleteZoneAction, saveDeliverySettingsAction, saveZoneAction } from "../../actions";
import { ActionForm, ConfirmButton } from "@/components/admin/form";
import { Check, Field, PageTitle, Panel } from "@/components/admin/fields";

export default async function DeliveryPage() {
  const s = await getSettings();
  const zones = await listZones();
  return (
    <>
      <PageTitle sub="Pedido mínimo, modalidades e taxa de entrega por bairro.">Entrega</PageTitle>
      <div className="space-y-6">
        <Panel title="Regras gerais">
          <ActionForm action={saveDeliverySettingsAction}>
            <div className="max-w-xs">
              <Field label="Pedido mínimo (R$)" hint="Use 0,00 para não exigir mínimo.">
                <input name="minOrder" inputMode="decimal" defaultValue={centsToInput(s.minOrderCents)} className="field" />
              </Field>
            </div>
            <div className="mt-3 flex flex-wrap gap-x-8">
              <Check name="deliveryEnabled" label="Aceitar entrega" defaultChecked={s.deliveryEnabled} />
              <Check name="pickupEnabled" label="Aceitar retirada no balcão" defaultChecked={s.pickupEnabled} />
            </div>
          </ActionForm>
        </Panel>
        <Panel title="Bairros atendidos">
          {zones.length === 0 && <p className="mb-4 text-sm text-cream/60">Nenhum bairro cadastrado. Sem bairros, o site só aceita retirada.</p>}
          <ul className="space-y-3">
            {zones.map((z) => (
              <li key={z.id} className="flex flex-wrap items-end gap-3 rounded-2xl border border-white/5 p-4">
                <ActionForm action={saveZoneAction} className="flex-1">
                  <input type="hidden" name="id" value={z.id} />
                  <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
                    <Field label="Bairro"><input name="name" defaultValue={z.name} className="field" /></Field>
                    <Field label="Taxa (R$)"><input name="fee" inputMode="decimal" defaultValue={centsToInput(z.feeCents)} className="field" /></Field>
                  </div>
                  <Check name="active" label="Atendido" defaultChecked={z.active} />
                </ActionForm>
                <form action={deleteZoneAction}>
                  <input type="hidden" name="id" value={z.id} />
                  <ConfirmButton label="Excluir" message={`Excluir o bairro ${z.name}?`} />
                </form>
              </li>
            ))}
          </ul>
          <div className="mt-5 rounded-2xl border border-dashed border-white/15 p-4">
            <ActionForm action={saveZoneAction} submitLabel="Adicionar bairro" resetOnSuccess>
              <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
                <Field label="Bairro"><input name="name" className="field" /></Field>
                <Field label="Taxa (R$)"><input name="fee" inputMode="decimal" placeholder="0,00" className="field" /></Field>
              </div>
              <Check name="active" label="Atendido" defaultChecked />
            </ActionForm>
          </div>
        </Panel>
      </div>
    </>
  );
}
