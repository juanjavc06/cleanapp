


export interface Permission {
    _id?: string;
    name: string;
    title: string;
    description?: string;
    required: string[];
    editable?: boolean;
    type?: number;
    permissions?: Permission[];
}


export interface Role  {
    _id?: string;
    name: string;
    description?: string;
    editable?: boolean;
    type?: number;
    permissions?: Permission[];
}