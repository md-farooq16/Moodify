console.log("🔴 Redis file is being loaded"); 

// Mocking Redis with an in-memory Map to avoid crashes from offline external Redis.
const store = new Map();

const redis = {
    get: async (key) => store.get(key) || null,
    set: async (key, value, mode, duration) => {
        store.set(key, value);
        if (duration) {
            setTimeout(() => store.delete(key), duration * 1000);
        }
    },
    on: (event, handler) => {
        if (event === 'connect') {
            handler();
        }
    }
};

module.exports = redis;