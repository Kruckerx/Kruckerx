import { getSettings } from "@/lib/repo";
import { DAY_NAMES, isOpenNow } from "@/lib/hours";
import { saveHoursAction } from "../../actions";
import { ActionForm } from "@/components/admin/form";
import { PageTitle, Panel } from "@/components/admin/fields";

export default async function HoursPage() {
  const s = await getSettings();
  const open = isOpenNow(s.hours);
  return (
    <>
      <PageTitle sub="Fora destes horários o site não registra pedidos. Turnos que passam da meia-noite são aceitos (ex.: 18:00 às 01:00). Sem horários cadastrados, o site não bloqueia por horário.">
        Horários
      </PageTitle>
      <p className="mb-6 text-sm text-cream/70">
        Agora (horário de Itatiba): {open === null ? "sem horários cadastrados" : open ? "aberto" : "fechado"}
      </p>
      <Panel title="Funcionamento">
        <ActionForm action={saveHoursAction}>
          <div className="space-y-3">
            {DAY_NAMES.map((name, day) => {
              const rows = s.hours.filter((h) => h.day === day);
              return (
                <div key={day} className="grid items-center gap-3 border-b border-white/5 pb-3 md:grid-cols-[120px_1fr_1fr]">
                  <span className="text-cream">{name}</span>
                  {[0, 1].map((slot) => (
                    <div key={slot} className="flex items-center gap-2">
                      <input type="time" name={`open-${day}-${slot}`} defaultValue={rows[slot]?.open} className="field" aria-label={`${name}, turno ${slot + 1}, abre`} />
                      <span className="text-cream/50">às</span>
                      <input type="time" name={`close-${day}-${slot}`} defaultValue={rows[slot]?.close} className="field" aria-label={`${name}, turno ${slot + 1}, fecha`} />
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-cream/45">Deixe os campos vazios nos dias fechados. O segundo turno é opcional.</p>
        </ActionForm>
      </Panel>
    </>
  );
}
