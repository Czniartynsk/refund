import { useEffect, useState } from "react";
import { createContext, type ReactNode } from "react";
import { api } from "../services/api";

type AuthContext = {
    isLoading: boolean
    session?: null | UserAPIResponse
    // Compartilha a função
    save: (data: UserAPIResponse) => void
    remove: () => void
}

const LOCAL_STORAGE_KEY = "@refund"

export const AuthContext = createContext({} as AuthContext)

export function AuthProvider({children}: { children: ReactNode } ){
    const [session, setSession] = useState<null | UserAPIResponse>(null)
    const [isLoading, setIsLoading] = useState(true)

    // Cria a função
    function save(data: UserAPIResponse){
        localStorage.setItem(`${LOCAL_STORAGE_KEY}:user`, JSON.stringify(data.user))
        // Token é só uma string... Não faz stringfy nele!!!
        localStorage.setItem(`${LOCAL_STORAGE_KEY}:token`, data.token)
        
        api.defaults.headers.common["Authorization"] = `Bearer ${data.token}`

        setSession(data)
    }

    function remove(){
        localStorage.removeItem(`${LOCAL_STORAGE_KEY}:user`)
        localStorage.removeItem(`${LOCAL_STORAGE_KEY}:token`)
        setSession(null)

        window.location.assign("/")
    }

    // Não precisa passar no Provider porque é uma função mais local
    function loadUser(){
        const user = localStorage.getItem(`${LOCAL_STORAGE_KEY}:user`)
        const token = localStorage.getItem(`${LOCAL_STORAGE_KEY}:token`)

        if(user && token){
            api.defaults.headers.common["Authorization"] = `Bearer ${token}`
            setSession({ token, user: JSON.parse(user) })
        }

        setIsLoading(false)
    }

    useEffect(() => {
        loadUser()
    }, [])

    return (
        <AuthContext.Provider value={{ session, save, isLoading, remove }}>
            {children}
        </AuthContext.Provider>
    )
}