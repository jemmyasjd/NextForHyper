import axios from "axios";
import { cookies } from "next/headers";
import { encrypt, decrypt } from "./encdec";

export const makeRequest = async (url, method = "POST", data = null, withToken = true) => {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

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



