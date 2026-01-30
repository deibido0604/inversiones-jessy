import axios from "axios";

const BASE_URL = "https://rifa-backend-beta.vercel.app/api-rifa";
// const BASE_URL = "http://localhost:3000/api-rifa";


export const createTicket = async (ticketData) => {
  try {
    const response = await axios.post(`${BASE_URL}/ticket/create`, ticketData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Error de red" };
  }
};
