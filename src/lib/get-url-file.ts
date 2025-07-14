import { FileModel } from "@/models/file";
import { flattenParams } from "./fetcher";

export const getURLFile = (file: FileModel) => {
  const token = typeof window !== "undefined" ? sessionStorage.getItem("token") : null
  const query = new URLSearchParams(flattenParams({
    'Authorization': token,
    'token': token,
    'name': file.key
  })).toString();
  return process.env.NEXT_PUBLIC_API_URL + file.url + "?" + query //${url}${query}
}