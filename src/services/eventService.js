/**
 *
 */
const EventService = {
    emitEvent(eventName, message = {}) {
        const event = new CustomEvent(eventName, {
            detail: { message },
        });
        window.dispatchEvent(event);
    },

    addEventListener(eventName, listener) {
        window.addEventListener(eventName, listener);
    },

    removeEventListener(eventName, listener) {
        window.removeEventListener(eventName, listener);
    },

    removeAllEventListener() {
        // Best-effort: browsers don't expose a list of listeners; leave as no-op
        // This method is kept for API compatibility.
    },
};

export default EventService;
