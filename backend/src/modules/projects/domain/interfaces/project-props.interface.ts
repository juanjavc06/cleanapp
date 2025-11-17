export type ProjectProps = {
    _id?: string;
    name: string;
    description?: string;
    active?: boolean;
    image?: string | null;
    banner?: string | null;
    content?: string;
    categoryId?: string;
};

export type ProjectUpdateProps = {
    name?: string;
    description?: string;
    active?: boolean;
    image?: string | null;
    banner?: string | null;
    content?: string;
    categoryId?: string;
};