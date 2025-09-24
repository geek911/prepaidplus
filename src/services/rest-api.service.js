import axios from "axios";
import { BASE_URL } from "./constants.util";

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
