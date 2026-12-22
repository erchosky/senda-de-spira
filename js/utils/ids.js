const SAFE_ID = /^[a-z0-9][a-z0-9._:-]*$/i;
export function isSafeId(value) {
  return typeof value === "string" && value.length <= 160 && SAFE_ID.test(value);
}
