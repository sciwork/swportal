export function displayEventTime(time: string) {
  return time.replace(
    /^(\s*(?:[01]?\d|2[0-3]):[0-5]\d)\s*-\s*((?:[01]?\d|2[0-3]):[0-5]\d)(?=$|\s|[（(])/,
    "$1 – $2",
  );
}
