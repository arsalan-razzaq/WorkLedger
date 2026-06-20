export const storageService = {
  read(key, fallback = []) {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : JSON.parse(value);
    } catch {
      return fallback;
    }
  },
  write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
    return value;
  },
  remove(key) {
    localStorage.removeItem(key);
  },
};
