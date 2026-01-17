
export const loadFromStorage = <T>(key: string, defaultValue: T): T => {
  try {
    const serializedItem = localStorage.getItem(key);
    if (serializedItem === null) return defaultValue;
    return JSON.parse(serializedItem) as T;
  } catch (error) {
    return defaultValue;
  }
};

export const saveToStorage = <T>(key: string, value: T): boolean => {
  try {
    const serializedItem = JSON.stringify(value);
    localStorage.setItem(key, serializedItem);
    return true;
  } catch (error) {
    return false;
  }
};

export const generateId = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};
