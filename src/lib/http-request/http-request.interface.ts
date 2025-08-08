import { IMeta, IPagination } from "src/common/interfaces/pagination.interface"

export interface ResHttpCommonFDN<T> {
    meta: IMeta
    data: T
    pagination?: IPagination
}