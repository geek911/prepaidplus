import { createStore } from "framework7";

/**
 * Framework7 Store - central place to keep app state
 * Handles login status, token management, and persistence.
 */
const store = createStore({
    // App state
    state: {
        isLoggedIn: false, // reactive flag for login status
        token: null, // authentication token (e.g., uid string)
        user: null, // full user description object
    },

    // Getters (computed values from state)
    getters: {
        isLoggedIn({ state }) {
            return state.isLoggedIn; // returns true/false
        },
        token({ state }) {
            return state.token; // returns auth token
        },
        user({ state }) {
            return state.user; // returns user object or null
        },
    },

    // Actions (methods to update state)
    actions: {
        /**
         * Login user
         * Saves token to state and localStorage for persistence
         */
        login({ state }, tokenOrObj) {
            // Backwards compatible: support either a token string or an object { token, user }
            let token = null;
            let user = null;

            if (typeof tokenOrObj === "string") {
                token = tokenOrObj;
            } else if (tokenOrObj && typeof tokenOrObj === "object") {
                token = tokenOrObj.token || null;
                user = tokenOrObj.user || null;
            }

            state.isLoggedIn = true;
            state.token = token;
            state.user = user;

            // Persist token and full user info in browser storage
            if (token) localStorage.setItem("authToken", token);
            if (user) localStorage.setItem("authUser", JSON.stringify(user));
        },

        /**
         * Logout user
         * Clears token from state and localStorage
         */
        logout({ state }) {
            state.isLoggedIn = false;
            state.token = null;
            state.user = null;

            // Remove from browser storage
            localStorage.removeItem("authToken");
            localStorage.removeItem("authUser");
        },

        /**
         * Hydrate store on app startup
         * Reads token from localStorage (if exists) and restores state
         */
        hydrate({ state }) {
            const token = localStorage.getItem("authToken");
            const userJson = localStorage.getItem("authUser");
            if (token) {
                state.isLoggedIn = true;
                state.token = token;
            }
            if (userJson) {
                try {
                    state.user = JSON.parse(userJson);
                } catch {
                    state.user = null;
                }
            }
        },
    },
});

export default store;
