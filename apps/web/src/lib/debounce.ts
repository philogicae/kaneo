function debounce<Args extends unknown[], R>(
  func: (...args: Args) => Promise<R> | R,
  delay: number,
) {
  let timeout: ReturnType<typeof setTimeout>;
  let pending: Args | null = null;
  const debounced = (...args: Args) => {
    clearTimeout(timeout);
    pending = args;
    timeout = setTimeout(() => {
      pending = null;
      void func(...args);
    }, delay);
  };

  debounced.cancel = () => {
    clearTimeout(timeout);
    pending = null;
  };

  // Runs the pending call immediately, e.g. when the editor unmounts because
  // the task changed or the sheet closed.
  debounced.flush = (): Promise<R> | R | undefined => {
    if (!pending) return undefined;
    const args = pending;
    pending = null;
    clearTimeout(timeout);
    return func(...args);
  };

  return debounced;
}

export default debounce;
