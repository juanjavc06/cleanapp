import { ProjectProps } from "../interfaces/project-props.interface";

export class Project {
    constructor(
        public readonly _id: string,
        public name: string,
        public description: string | undefined,
        public active: boolean,
        public image?: string | null,
        public banner?: string | null,
        public content?: string | undefined,
    ) {}

    static create(props: ProjectProps): Project {
        return new Project(
            props._id!,
            props.name,
            props.description,
            props.active ?? true,
            props.image ?? null,
            props.banner ?? null,
            props.content,
        );
    }
}