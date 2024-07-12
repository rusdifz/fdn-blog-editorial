import { IsNotEmpty, IsOptional } from "class-validator";

export interface ESBody {
    query?: ESQuery
    sort?: object[]
    from?: number
    size?: number
    source_fields?: string[]
}

export interface ESQuery {
    bool?: ESQueryBool 
    more_like_this?: {
        fields : string[]
        like : string
        min_term_freq : number
        max_query_terms : number
    }
    exists?: Object
    match?: Object
    match_all?: Object
    match_phrase?: Object
    term?: Object
    terms?: Object
    range?: Object
    regexp?: Object
    nested?: ESQueryNested
    function_score?: {
        query: ESQuery
        random_score: {}
        boost_mode: string
    }
    query_string?: {
        query?: string
        fields?: string[]
        nested?: ESQueryNested
        minimum_should_match?: string
        default_operator?: string
        analyze_wildcard?: boolean
    }
}

interface ESQueryBool {
    must?: ESQuery[]
    must_not?: ESQuery[]
    filter?: ESQuery[]
    should?: ESQuery[]
    nested?: ESQueryNested
}

interface ESQueryNested {
    path?: string
    query?: ESQuery
}