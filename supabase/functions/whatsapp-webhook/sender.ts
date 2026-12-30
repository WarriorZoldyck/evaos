interface EvolutionKey {
  remoteJid?: string;
  remoteJidAlt?: string;
}

// LIDs are opaque identifiers, never phone numbers. Keep the original JID for media.
export function evolutionSenderPhone(key: EvolutionKey | undefined): string {
  const jid = [key?.remoteJid, key?.remoteJidAlt]
    .find(value => value && /^\d{10,15}@s\.whatsapp\.net$/.test(value));
  return jid ? jid.split("@")[0] : "";
}