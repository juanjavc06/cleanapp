export type ProjectProps = {
    _id?: string;
    name: string;
    description?: string;
    active?: boolean;
};

export type ProjectUpdateProps = {
    name?: string;
    description?: string;
    active?: boolean;
};