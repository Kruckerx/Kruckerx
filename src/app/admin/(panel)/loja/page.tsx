import { getSettings } from "@/lib/repo";
import { changePasswordAction, saveStoreAction } from "../../actions";
import { ActionForm } from "@/components/admin/form";
import { Check, Field, PageTitle, Panel } from "@/components/admin/fields";

export default async function StorePage() {
  const s = await getSettings();
  return (
    <>
      <PageTitle sub="Contato, pagamento e imagens de destaque.">Loja</PageTitle>
      <div className="space-y-6">
        <ActionForm action={saveStoreAction} multipart className="space-y-6" submitLabel="Salvar dados da loja">
          <Panel title="Pedidos">
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="WhatsApp que recebe os pedidos" hint="Código do país + DDD + número, só dígitos. Ex.: 5511900000000.">
                <input name="whatsapp" inputMode="tel" defaultValue={s.whatsapp} className="field" />
              </Field>
              <Field label="Formas de pagamento (uma por linha)" hint="Ex.: Pix, Cartão de crédito na entrega, Dinheiro. Com “Dinheiro”, o site pergunta o troco.">
                <textarea name="paymentMethods" defaultValue={s.paymentMethods.join("\n")} className="field min-h-28" />
              </Field>
            </div>
            <Check name="acceptingOrders" label="Recebendo pedidos pelo site" defaultChecked={s.acceptingOrders} />
          </Panel>
          <Panel title="Informações">
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Nome da loja"><input name="storeName" defaultValue={s.storeName} className="field" /></Field>
              <Field label="Cidade"><input name="city" defaultValue={s.city} className="field" /></Field>
              <Field label="Endereço"><input name="address" defaultValue={s.address} className="field" /></Field>
              <Field label="Instagram" hint="@usuario ou link do perfil"><input name="instagram" defaultValue={s.instagram} className="field" /></Field>
            </div>
          </Panel>
          <Panel title="Imagens de destaque">
            <div className="grid gap-6 md:grid-cols-2">
              {([
                ["hero_image", "Foto do hero (primeira tela)", s.heroImage],
                ["special_image", "Foto da Piscina de Cheddar na Barca", s.specialImage],
              ] as const).map(([key, label, url]) => (
                <div key={key}>
                  <span className="label">{label}</span>
                  <div className="mb-3 grid aspect-[4/3] place-items-center overflow-hidden rounded-2xl bg-coal text-xs text-cream/40">
                    {url ? <img src={url} alt="" className="h-full w-full object-cover" /> : "Sem foto: o site usa a ilustração provisória"}
                  </div>
                  <input type="file" name={key} accept="image/jpeg,image/png,image/webp,image/heic,image/avif" className="block text-sm text-cream/70 file:mr-4 file:rounded-full file:border-0 file:bg-cream file:px-4 file:py-2 file:text-coal" />
                  {url && <Check name={`remove_${key}`} label="Remover foto" />}
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-cream/45">Para o hero, prefira uma foto recortada (PNG com fundo transparente) ou com fundo escuro.</p>
          </Panel>
        </ActionForm>

        <Panel title="Alterar senha">
          <ActionForm action={changePasswordAction} submitLabel="Alterar senha">
            <div className="grid max-w-xl gap-4 md:grid-cols-2">
              <Field label="Senha atual"><input name="current" type="password" autoComplete="current-password" className="field" /></Field>
              <Field label="Nova senha"><input name="next" type="password" autoComplete="new-password" minLength={10} className="field" /></Field>
            </div>
          </ActionForm>
        </Panel>
      </div>
    </>
  );
}
