"use client";

import { useState } from "react";
import { createCampaign } from "@/modules/campaigns/application/actions";

export function CampaignCreateForm() {
  const [message, setMessage] = useState("");
  return (
    <form action={async (data) => { const result = await createCampaign(data); setMessage(result.message); if (result.ok) window.location.reload(); }} className="mt-8 grid gap-3 rounded-xl border border-white/10 p-5 sm:grid-cols-[1fr_180px_auto]">
      <label className="grid gap-2 text-sm">Nome da campanha<input name="name" required maxLength={80} className="rounded-md bg-white/10 p-3" /></label>
      <label className="grid gap-2 text-sm">Modo<select name="mode" className="rounded-md bg-white/10 p-3"><option value="solo">Solo</option><option value="multiplayer">Multiplayer</option></select></label>
      <button className="self-end rounded-full bg-[#ddb86c] px-5 py-3 text-sm font-semibold text-black">Criar</button>
      {message && <p role="status" className="text-sm sm:col-span-3">{message}</p>}
    </form>
  );
}
