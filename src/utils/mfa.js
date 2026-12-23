import { supabase } from "./supabase";

export const MFA_ERRORS = {
  mfa_verification_failed: "El código no es correcto. Escribe el que ves ahora en tu app.",
  mfa_challenge_expired: "El código venció. Escribe el nuevo.",
  over_request_rate_limit: "Hiciste varios intentos seguidos. Espera unos minutos y vuelve a probar.",
};

// La app del celular vinculada a esta cuenta, o undefined si no hay.
export async function verifiedFactor() {
  const { data, error } = await supabase.auth.mfa.listFactors();
  if (error) throw error;
  return data.totp[0];
}

export async function needsMfaCode() {
  const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (error) throw error;
  return data.nextLevel === "aal2" && data.currentLevel !== "aal2";
}

export async function verifyMfaCode(factorId, code) {
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code });
  if (error) throw error;
}
