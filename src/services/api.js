import axios from "axios";

const API_URL = "http://localhost/wamp_api";



export const login = async (username, password) => {
  return await axios.post(`${API_URL}/login.php`, { username, password });
};
