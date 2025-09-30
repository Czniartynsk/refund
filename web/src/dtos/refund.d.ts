type RefundsAPIResponse = {
    id: string
    userId: string
    name: string
    category: CategoriesAPIEnum
    filename: string
    amount: number
    user: {
        name: string
    }
}

type RefundsPaginationAPIResponse = {
    refunds: RefundsAPIResponse[]
    pagination: {
        page: number
        perPage: number
        totalPages: number
        totalRecords: number
    }
}