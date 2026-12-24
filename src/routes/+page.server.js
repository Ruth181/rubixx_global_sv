import { env } from '$env/dynamic/private'

export const load = async({fetch}) => {
    let services = []
    let serviceError = false
    
    const up = await fetch(`${env.API_URL}/uploads`);
    const projects = up.ok ? await up.json() : [];

    try{
        const response = await fetch(`${env.API_URL}/service`);
        if (!response.ok) throw new Error(`Api responded with ${response.status}`)
        
        services = await response.json()

    }catch (e){
        console.error("Could not load services : ", e.message)
        serviceError = true
    }
    return {
        projects,
        services,
        serviceError
    }
}

