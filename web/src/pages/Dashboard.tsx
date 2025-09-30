import { useEffect, useState, type FormEvent } from "react";
import { AxiosError } from "axios";

import { api } from "../services/api";

import searchSvg from "../assets/search.svg"
import { CATEGORIES } from "../utils/categories";
import { formatCurrency } from "../utils/formatCurrency";

import { Input } from "../components/Input";
import { Button } from "../components/Button";
import { Pagination } from "../components/Pagination";
import { RefundItem, type RefundItemProps } from "../components/RefundItem";

const PER_PAGE = 2

// const REFUND_EXAMPLE = {
//     id: "123",
//     username: "Bruno A Sousa",
//     category: CATEGORIES["transport"].name,
//     amount: formatCurrency(23.5),
//     categoryImg: CATEGORIES["transport"].icon
// }

export function Dashboard(){
    const [name, setName] = useState("")
    const [page, setPage] = useState(1)
    const [totalOfPage, setTotalOfPage] = useState(0)
    const [refunds, setRefunds] = useState<RefundItemProps[]>([])

    async function fetchRefunds(){
        // e.preventDefault()

        // console.log(name)
        try {
            const response = await api.get<RefundsPaginationAPIResponse>(`/refunds?name=${name.trim()}&page=${page}&perPage=${PER_PAGE}`)

            setRefunds(response.data.refunds.map((refund)=> ({
                id: refund.id,
                username: refund.user.name,
                category: refund.name,
                amount: formatCurrency(refund.amount),
                categoryImg: CATEGORIES[refund.category].icon
            })))

            setTotalOfPage(response.data.pagination.totalPages)
            
        } catch (error) {
            console.log(error)

            if(error instanceof AxiosError){
                return alert(error.response?.data.message)
            }

            alert("Não foi possível carregar")
        }
    }

    function handlePagination(action: "next" | "previous"){
        setPage((currentPage) => {
            if(action === "next" && currentPage < totalOfPage){
                return currentPage + 1
            }

            if(action === "previous" && currentPage > 1){
                return currentPage - 1
            }

            return currentPage
        })
    }

    function onSubmit(e: FormEvent){
        e.preventDefault()

        fetchRefunds()
    }

    useEffect(() => {
        fetchRefunds()
    }, [page])

    return (
        <div className="bg-gray-500 rounded-xl p-10 md:min-w-[768px]">
            <h1 className="text-gray-100 font-bold text-xl flex-1">Solicitações</h1>

            <form 
                onSubmit={onSubmit}
                className="flex flex-1 items-center justify-between pb-6 border-b-[1px]
                border-b-gray-400 md:flex-row gap-2 mt-6"
            >
                
                <Input placeholder="Pesquisar pelo nome" onChange={e => setName(e.target.value)} />

                <Button type="submit" variant="icon">
                    <img src={searchSvg} alt="Ícone de pesquisa" className="w-5" />
                </Button>
                
            </form>

            <div className="my-6 flex flex-col gap-4 max-h-[342px] overflow-y-scroll">
                { refunds.map((refund) => <RefundItem key={refund.id} data={refund} href={`/refund/${refund.id}`}/>) }
            </div>

            <Pagination current={page} total={totalOfPage} onNext={() => handlePagination("next")} onPrevious={() => handlePagination("previous")}/>
        </div>
    )
}