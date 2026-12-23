const API=process.env.NEXT_PUBLIC_API_URL||"http://localhost:5000/api";
export async function api<T=any>(path:string,options:RequestInit={}):Promise<T>{
 const response=await fetch(`${API}${path}`,{...options,credentials:"include",headers:{"Content-Type":"application/json",...(options.headers||{})}});
 const data=await response.json().catch(()=>({message:"Unexpected server response"}));
 if(!response.ok)throw new Error(data.message||"Request failed");
 return data as T;
}
