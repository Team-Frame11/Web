let accessToken = null;
let version = 0;

export const tokenStore = {
  get() {
    return accessToken;
  },

  getVersion() {
    return version;
  },

  set(token) {
    accessToken = token;
    version += 1;
  },

  clear() {
    accessToken = null;
    version += 1;
  },
};
