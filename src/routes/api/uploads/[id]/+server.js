import { json } from "@sveltejs/kit";
import { env } from "$env/dynamic/private";

export async function GET({params, fetch}){
    try{
        const res = await fetch(`${env.API_URL}/uploads/${params.id}`)

        if(!res.ok) throw new Error(`API Responded with ${res.status}`)

        return json(await res.json())
    }catch(e){
        console.error('Could not load uploads for service', params.id, e.message);
        return json({error : 'Could not load uploads' }, {status : 502})
    }
}