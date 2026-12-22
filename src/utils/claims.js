import { isSupabaseConfigured, supabase } from "./supabase";

export const RESPONSE_DAYS = 15;

// Cuenta de lunes a viernes. No descuenta feriados, así que la fecha nunca se pasa del plazo legal.
export function responseDeadline(createdAt) {
  const date = new Date(createdAt);
  for (let days = 0; days < RESPONSE_DAYS;) {
    date.setDate(date.getDate() + 1);
    if (date.getDay() !== 0 && date.getDay() !== 6) days += 1;
  }
  return date;
}

export function formatClaimDate(date) {
  return new Date(date).toLocaleDateString("es-PE", { day: "numeric", month: "long", year: "numeric", timeZone: "America/Lima" });
}

export async function registerClaim(claim) {
  if (!isSupabaseConfigured || !supabase) throw new Error("Supabase no está configurado.");
  const { data, error } = await supabase.rpc("register_claim", { p_claim: claim });
  if (error) throw error;
  return data;
}
