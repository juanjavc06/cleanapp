


export interface Permission {
    name: string;
    title: string;
    description?: string;
    required?: string[];
    editable?: boolean;
    type?: number;
    permissions?: Permission[];
}


export interface Role  {
    name: string;
    title: string;
    description?: string;
    required: string[];
    editable?: boolean;
    type?: number;
    permissions?: Permission[];
}