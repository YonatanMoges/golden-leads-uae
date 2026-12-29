// Dubai has a fixed UTC+4 offset. Keep date-only tasks untimed.
export function dubaiLocal(value: string) {
  return value.length === 10
    ? value
    : new Date(Date.parse(value) + 14400000).toISOString().slice(0, 16);
}
export function scheduleFields(value?: string) {
  const local = value ? dubaiLocal(value) : "";
  return { next_follow_up_at: local.slice(0, 10) || null, follow_up_time: local.slice(11) || null };
}
export function scheduleValue(day: string | null, time: string | null) {
  return day && time ? new Date(day + "T" + time + "+04:00").toISOString() : day || undefined;
}
export function deadline(value: string) {
  return Date.parse(value.length === 10 ? value + "T23:59:59.999+04:00" : value);
}
