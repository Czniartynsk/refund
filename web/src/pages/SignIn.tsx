import { useActionState } from "react";
import z, { ZodError } from "zod";
import { AxiosError } from "axios";

import { api } from "../services/api";
import { useAuth } from "../hooks/useAuth";

import { Button } from "../components/Button";
import { Input } from "../components/Input";

const signInSchema = z.object({
    email: z.email({ message: "E-mail inválido" }),
    password: z.string().trim().min(1, { message: "Informe a senha" })
})

export function SignIn(){
    // const [email, setEmail] = useState("")
    // const [password, setPassword] = useState("")
    
    // const [isLoading, setIsLoading] = useState(false)
    const [state, formAction, isLoading] = useActionState(signIn, null)
    
    const auth = useAuth()

    // O primeiro parâmetro que a função recebe é o estado anterior. O segundo são os dados do formulário
    async function signIn(prevState: any, formData: FormData){
        try {            
            const data = signInSchema.parse({
                email: formData.get("email"),
                password: formData.get("password")
            })

            const response = await api.post("/sessions", data)

            //console.log(response.data)
            auth.save(response.data)

        } catch (error) {
            // O que é retornado na Action fica no state, então assim ele tem um conteúdo de message
            if(error instanceof ZodError){
                return { message: error.issues[0].message }
            }

            if(error instanceof AxiosError){
                return { message: error.response?.data.message }
            }

            return { message: "Não foi possível entrar!" }
        }
    }

    return (
        <form 
            className="w-full flex flex-col gap-4" 
            action={formAction}
        >
            <Input name="email" type="email" required legend="E-mail" placeholder="seu@emai.com" 
            // onChange={e => setEmail(e.target.value)}
            />
            <Input name="password" type="password" required legend="Senha" placeholder="123456" 
            // onChange={e => setPassword(e.target.value)}
            />

            <p className="text-sm text-red-600 text-center my-4 font-medium">
                {state?.message}
            </p>

            <Button isLoading={isLoading} type="submit">Entrar</Button>

            <a 
                href="/signup" 
                className="text-sm font-semibold text-gray-100 mt-10 mb-4
                text-center hover:text-green-800 transition ease-linear"
            >
                Criar conta
            </a>
        </form>
    )
}