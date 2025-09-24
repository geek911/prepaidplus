import { HttpStatusCode } from "axios";
import apiClient from "../../../utils/api-client.util"


const loginProvider = async (email, password) => {


    const body = {
        "definition": "login",
        "data": {
            "email": email,
            "password": password
        }
    }

    const response = await apiClient.post("/portal-controller", body);

    if (response.status === HttpStatusCode.Ok) {
        return response.data;
    }

    return null;


}

export default loginProvider;