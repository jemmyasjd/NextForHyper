import axios from "axios";
import { encrypt, decrypt } from "@/utils/encdec";

export const makeClientRequest = async (url, method = "POST", data = null, token = null, withToken = true) => {
  const headers = {
    "Accept-Language": "en",
    "Content-Type": "text/plain",
    "api-key": encrypt(process.env.NEXT_PUBLIC_API_KEY),
  };

  if (withToken && token) {
    headers["token"] = token;
  }

  console.log(data);

  const res = await axios({
    method,
    url,
    headers,
    data: data ? encrypt(data) : "",
  });

  return decrypt(res.data);
};
