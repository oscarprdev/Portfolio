export interface ContactMessage {
  name: string;
  from: string;
  message: string;
}

const oneLine = (value: string) => value.replace(/\s+/g, ' ').trim();

/** Returns null when no address is configured, so the UI can offer another way to get in touch. */
export function buildMailto(to: string, { name, from, message }: ContactMessage): string | null {
  if (!to.trim()) return null;
  const subject = `Message from ${oneLine(name)}`;
  const body = [message.trim(), '', oneLine(name), oneLine(from)].join('\n').replace(/\r?\n/g, '\r\n');
  return `mailto:${to.trim()}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
