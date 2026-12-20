// Token + user storage.
// "Remember me" ON  -> localStorage   (survives closing the browser)
// "Remember me" OFF -> sessionStorage (cleared when the tab closes)

const TOKEN_KEY = "jobtrack_token";
const USER_KEY = "jobtrack_user";

const read = (key) =>
  localStorage.getItem(key) ?? sessionStorage.getItem(key);

export const getToken = () => read(TOKEN_KEY);

export const getStoredUser = () => {
  try {
    const raw = read(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const saveSession = ({ token, user }, remember = true) => {
  clearSession();
  const store = remember ? localStorage : sessionStorage;
  store.setItem(TOKEN_KEY, token);
  store.setItem(USER_KEY, JSON.stringify(user));
};

export const updateStoredUser = (user) => {
  const store = localStorage.getItem(TOKEN_KEY) ? localStorage : sessionStorage;
  store.setItem(USER_KEY, JSON.stringify(user));
};

export const clearSession = () => {
  [localStorage, sessionStorage].forEach((s) => {
    s.removeItem(TOKEN_KEY);
    s.removeItem(USER_KEY);
  });
};