
import axios from "axios";

const axiosInstance = axios.create({
    baseURL: "https://axios-commerce-api.onrender.com"
});

export default axiosInstance;
