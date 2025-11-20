import { decrypt } from "./encdec";
import { cookies } from "next/headers";

export const decryptRole = () => {
    const store = cookies();
    const role = store.get("role")?.value;
    const decryptedRole = decrypt(role);
    return decryptedRole;
}