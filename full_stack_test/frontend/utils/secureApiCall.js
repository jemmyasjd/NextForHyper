import axios from "axios";
import { encrypt, decrypt } from "./encdec";

export const makeClientRequest = async (url, method = "POST", data = null, withToken = true) => {
    const token = document.cookie
    .split('; ')
    .find((row) => row.startsWith('token='))
    ?.split('=')[1] || null;

  const headers = {
    "Accept-Language": "en",
    "Content-Type": "text/plain",
    "api-key": encrypt(process.env.NEXT_PUBLIC_API_KEY),
  };

  if (withToken && token) {
    headers["token"] = token;
  }

  const options = {
    method,
    url,
    headers,
    data: data ? encrypt(data) : "",
  };

  const res = await axios(options);
  return decrypt(res.data);
};



