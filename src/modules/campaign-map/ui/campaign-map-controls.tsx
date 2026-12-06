"use client";

import { useActionState } from "react";
import { retryActivateCampaignMap, uploadAndActivateCampaignMap, type CampaignMapActionState } from "@/modules/campaign-map/application/actions";

const initialState: CampaignMapActionState = { message: "" };

export function CampaignMapControls({ campaignId, maps }: { campaignId: string; maps: { id: string; created_at: string; is_active: boolean }[] }) {
  const [state, formAction, pending] = useActionState(uploadAndActivateCampaignMap, initialState);
  const [retryState, retryAction, retryPending] = useActionState(retryActivateCampaignMap, initialState);

  return (
    <section className="mt-8 rounded-xl border border-white/10 bg-[#191a16] p-5">
      <h2 className="serif text-2xl">Mapa da campanha</h2>
      <p className="mt-2 text-sm text-[#a9a294]">Envie PNG, JPEG ou WebP de até 8 MiB. O novo mapa só substitui o atual depois do envio confirmado.</p>
      <form action={formAction} className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end">
        <input type="hidden" name="campaignId" value={campaignId} />
        <label className="grid flex-1 gap-2 text-sm" htmlFor="mapImage">Imagem do mapa
          <input id="mapImage" name="mapImage" type="file" accept="image/png,image/jpeg,image/webp" required className="rounded-lg border border-white/15 p-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-[#ddb86c] file:px-3 file:py-2 file:text-[#16140f]" />
        </label>
        <button disabled={pending} className="rounded-lg bg-[#ddb86c] px-4 py-3 text-sm font-semibold text-[#16140f] disabled:opacity-60">{pending ? "Enviando…" : "Enviar e ativar"}</button>
      </form>
      {(retryState.message || state.message) && <p role="status" aria-live="polite" className="mt-4 text-sm text-[#ddb86c]">{retryState.message || state.message}</p>}
      {(state.retryMapId || retryState.retryMapId) && <form action={retryAction} className="mt-3">
        <input type="hidden" name="campaignId" value={campaignId} />
        <input type="hidden" name="mapId" value={state.retryMapId ?? retryState.retryMapId} />
        <button disabled={retryPending} className="rounded-lg border border-[#ddb86c]/50 px-4 py-2 text-sm disabled:opacity-60">{retryPending ? "Ativando…" : "Tentar ativar novamente"}</button>
      </form>}
      {maps.length > 0 && <form action={retryAction} className="mt-6 flex flex-col gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-end">
        <input type="hidden" name="campaignId" value={campaignId} />
        <label htmlFor="existingMap" className="grid flex-1 gap-2 text-sm">Selecionar mapa enviado
          <select id="existingMap" name="mapId" defaultValue={maps.find((map) => map.is_active)?.id ?? maps[0].id} className="rounded-lg border border-white/15 bg-[#11120f] p-3">
            {maps.map((map) => <option key={map.id} value={map.id}>{map.is_active ? "Ativo · " : "Disponível · "}{new Date(map.created_at).toLocaleString("pt-BR")}</option>)}
          </select>
        </label>
        <button disabled={retryPending} className="rounded-lg border border-[#ddb86c]/50 px-4 py-3 text-sm disabled:opacity-60">Ativar mapa selecionado</button>
      </form>}
    </section>
  );
}
