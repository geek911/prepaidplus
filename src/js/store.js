import { createStore } from "framework7";

/**
 * Framework7 Store - central place to keep app state
 * Handles login status, token management, and persistence.
 */
const store = createStore({
    // App state
    state: {
        isLoggedIn: false, // reactive flag for login status
        token: null, // authentication token (e.g., JWT)
    },

    // Getters (computed values from state)
    getters: {
        isLoggedIn({ state }) {
            return state.isLoggedIn; // returns true/false
        },
        token({ state }) {
            return state.token; // returns auth token
        },
    },

    // Actions (methods to update state)
    actions: {
        /**
         * Login user
         * Saves token to state and localStorage for persistence
         */
        login({ state }, token) {
            state.isLoggedIn = true;
            state.token = token;

            // Persist token in browser storage
            localStorage.setItem("authToken", token);
        },

        /**
         * Logout user
         * Clears token from state and localStorage
         */
        logout({ state }) {
            state.isLoggedIn = false;
            state.token = null;

            // Remove from browser storage
            localStorage.removeItem("authToken");
        },

        /**
         * Hydrate store on app startup
         * Reads token from localStorage (if exists) and restores state
         */
        hydrate({ state }) {
            const token = localStorage.getItem("authToken");
            if (token) {
                state.isLoggedIn = true;
                state.token = token;
            }
        },
    },
});

export default store;
