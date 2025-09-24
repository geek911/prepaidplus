import axios from "axios";
import { BASE_URL } from "../utils/constants.util";

// Create a dedicated instance of Axios
const apiClient = axios.create({
    baseURL: BASE_URL,
    timeout: 5000, // 5 second timeout
    headers: {
        "Authorization": `Bearer YOUR_SUPER_SECRET_TOKEN`,
        "Content-Type": "application/json",
    },
});

// You can also add interceptors to this specific instance
apiClient.interceptors.response.use(
    (response) => {
        // Any status code that lie within the range of 2xx cause this function to trigger
        return response;
    },
    (error) => {
        // Any status codes that falls outside the range of 2xx cause this function to trigger
        if (error.response && error.response.status === 401) {
            console.log("Unauthorized request! Redirecting to login...");
            // window.location = '/login';
        }
        return Promise.reject(error);
    }
);

// Export the configured instance
export default apiClient;

export const loginProvider = async (email, password) => {
    const body = {
        definition: "login",
        data: {
            email: email,
            password: password,
        },
    };

    const response = await apiClient.post("/portal-controller", body);

    if (response.status === 200) {
        return response.data;
    }

    return null;
};

// Provider: Forgot Password
// Assumption: the backend accepts definition: "forgot-password" with data:{ email }
// Accept an optional options object with `signal` to support request aborting
export const forgotPasswordProvider = async (email, options = {}) => {
    const body = {
        definition: "forgot-password",
        data: { email },
    };

    // axios supports passing an AbortSignal in `signal` (modern versions)
    const axiosOpts = {};
    if (options.signal) axiosOpts.signal = options.signal;

    const response = await apiClient.post(
        "/portal-controller",
        body,
        axiosOpts
    );

    if (response.status === 200) {
        return response.data;
    }

    return null;
};
