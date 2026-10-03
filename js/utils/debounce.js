export function debounce(callback, wait = 180) {
  let timer;
  let lastArgs = null;
  const wrapped = (...args) => {
    lastArgs = args;
    clearTimeout(timer);
    timer = setTimeout(() => {
      lastArgs = null;
      callback(...args);
    }, wait);
  };
  wrapped.flush = () => {
    clearTimeout(timer);
    if (!lastArgs) return;
    const args = lastArgs;
    lastArgs = null;
    callback(...args);
  };
  wrapped.cancel = () => {
    clearTimeout(timer);
    lastArgs = null;
  };
  return wrapped;
}
