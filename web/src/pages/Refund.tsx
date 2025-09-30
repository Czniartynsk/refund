import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import z, { ZodError } from "zod";
import { AxiosError } from "axios";

import { api } from "../services/api";
import fileSvg from "../assets/file.svg"
import { CATEGORIES, CATEGORIES_KEYS } from "../utils/categories";

import { Input } from "../components/Input";
import { Select } from "../components/Select";
import { Upload } from "../components/Upload";
import { Button } from "../components/Button";
import { formatCurrency } from "../utils/formatCurrency";

const refundsSchema = z.object({
    name: z.string().min(3, { message: "Informe um nome claro para sua solicitação" }),
    category: z.string().min(1, { message: "Informe a categoria" }),
    amount: z.coerce.number({ message: "Informe um valor válido" }).positive({ message: "O valor deve ser superior a 0" })
})


export function Refund(){
    const [name, setName] = useState("")
    const [amount, setAmount] = useState("")
    const [category, setCategory] = useState("")
    // No formato que está o isLoading, não da pra ser usado aqui, então aqui é criado outro estado
    const [isLoading, setIsLoading] = useState(false)
    // Estado usado pra enviar o arquivo
    const [file, setFile] = useState<File | null>(null)
    // Separa o arquivo pra exibir, do estado que é usado pra enviar o arquivo
    const [fileUrl, setFileUrl] = useState<string | null>(null)
    
    const navigate = useNavigate()
    const params = useParams<{id: string}>()

    async function onSubmit(e: React.FormEvent){
        e.preventDefault()

        if(params.id){
            return navigate(-1)
        }

        try {
            setIsLoading(true)

            if(!file){
                return alert("Selecione um arquivo de comprovante")
            }
            
            // Pra mandar aquivo, tem que mandar ele inteiro, e não só o nome. Pois ele ainda está na máquina do usuário
            const fileUploadForm = new FormData()
            // Cria formulário pra levar o arquivo para a api
            
            // Anexa o arquivo no campo que a api espera "file" e passa o arquivo file
            fileUploadForm.append("file", file) 
            
            // Pega a resposta da api, para pegar o nome do arquivo, pois a api pode mudar o nome do arquivo.
            const response = await api.post("/uploads", fileUploadForm)

            const data = refundsSchema.parse({ name, category, amount: amount.replace(",", ".") })

            await api.post("/refunds", { ...data, filename: response.data.filename })

            // Bloqueia para que só acesse a rota se o formulário for submetido
            // Configuração continua na página do Confirm
            navigate("/confirm", { state: { fromSubmit: true } })

        } catch (error) {
            if(error instanceof ZodError){
                return alert(error.issues[0].message)
            }

            if(error instanceof AxiosError){
                return alert(error.response?.data.message)
            }

            alert("Não foi possível realizar a solicitação")
        } finally {
            setIsLoading(false)
        }
    }

    async function fetchRefund(id: string){
        try {
            const { data } = await api.get<RefundsAPIResponse>(`/refunds/${id}`)
    
            setName(data.name)
            setAmount(formatCurrency(data.amount))
            setCategory(data.category)
            setFileUrl(data.filename)

        } catch (error) {
            console.log(error)

            if(error instanceof AxiosError){
                alert(error.response?.data.message)
            }

            alert("Não foi possível carregar")
        }
    }

    useEffect(() =>{
        if(params.id){
            fetchRefund(params.id)
        }
    },[params.id])

    return (
        <form 
            className="bg-gray-500 w-full rounded-xl flex flex-col p-10 gap-6
            lg:min-w-[512px]"
            onSubmit={onSubmit}
        >
            <header>
                <h1 className="text-xl font-bold text-gray-100">Solicitação de reembolso</h1>
                <p className="text-sm text-gray-200 mt-2 mb-4">Dados da despesa para solicitar reembolso.</p>
            </header>

            <Input 
                required 
                legend="Nome da solicitação"
                value={name}
                onChange={e => setName(e.target.value)}
                disabled={!!params.id}
            />

            <div className="flex gap-4">
                <Select 
                    required 
                    legend="Categoria" 
                    value={category} 
                    onChange={(e) => setCategory(e.target.value)}
                    disabled={!!params.id}
                    >
                    { 
                        CATEGORIES_KEYS.map((category) => (
                            <option key={category} value={category}>
                                {CATEGORIES[category].name}
                            </option>
                        )) 
                    } 
                </Select>

                <Input legend="Valor" required value={amount} onChange={e => setAmount(e.target.value)} disabled={!!params.id}/>
            </div>

            {
                params.id && fileUrl ? 
                (<a href={`http://localhost:3333/uploads/${fileUrl}`} target="_blank" className="text-sm text-green-100 font-semibold flex items-center justify-center gap-2 my-6 hover:opacity-70 transition ease-linear">
                    <img src={fileSvg} alt="Ícone de arquivo" />
                    Abrir comprovante
                </a>)
                :
                <Upload filename={file && file.name} onChange={e => e.target.files && setFile(e.target.files[0])} disabled={!!params.id}/>
            }

            <Button type="submit" isLoading={isLoading}>{params.id ? 'Voltar': 'Enviar'}</Button>
        </form>
    )
}