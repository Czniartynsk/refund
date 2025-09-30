import { useState } from "react";
import z, { ZodError } from "zod";
import { AxiosError } from "axios";
import { useNavigate } from "react-router";

import { api } from "../services/api";

import { Button } from "../components/Button";
import { Input } from "../components/Input";

const signUpSchema = z.object({
    name: z.string().trim().min(1, { message: "Informe o nome"}),
    email: z.email({ message: "E-mail inválido"}),
    password: z.string().min(6, { message: "A senha deve ter pelo menos 6 dígitos" }),
    passwordConfirm: z.string({ message: "Confirme a senha"})
}).refine((data) => data.password === data.passwordConfirm, {
    message: "As senhas não coincidem",
    path: ["passwordConfirm"],
})

export function SignUp(){
    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [passwordConfirm, setPasswordConfirm ] = useState("")
    // Verificar necessidade do isLoading
    const [isLoading, setIsLoading] = useState(false)

    const navigate = useNavigate()

    async function onSubmit(e: React.FormEvent){
        e.preventDefault()

        try {
            setIsLoading(true)

            const data = 
            signUpSchema.parse(
                {name, email, password, passwordConfirm}
            )

            await api.post("/users", data)

            if(confirm("Cadastrado com sucesso. Deseja ir para a página de login?")){
                navigate("/")
            }

        } catch (error) {
            if(error instanceof ZodError){
                return alert(error.issues[0].message)
            }

            if(error instanceof AxiosError){
                return alert(error.response?.data.message)
            }

            alert("Não foi possível cadastrar!")
        } finally {
            setIsLoading(false)
        }

    }

    return (
        <form className="w-full flex flex-col gap-4" onSubmit={onSubmit}>
            <Input type="name" required legend="Nome" placeholder="Seu nome" onChange={e => setName(e.target.value)}/>
            <Input type="email" required legend="E-mail" placeholder="seu@emai.com" onChange={e => setEmail(e.target.value)}/>
            <Input type="password" required legend="Senha" placeholder="123456" onChange={e => setPassword(e.target.value)}/>
            <Input type="password" required legend="Confirmar senha" placeholder="123456" onChange={e => setPasswordConfirm(e.target.value)}/>

            <Button isLoading={isLoading} type="submit">Cadastrar</Button>

            <a 
                href="/" 
                className="text-sm font-semibold text-gray-100 mt-10 mb-4
                text-center hover:text-green-800 transition ease-linear"
            >
                Já tenho uma conta
            </a>
        </form>
    )
}