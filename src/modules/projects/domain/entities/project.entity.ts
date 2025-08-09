import { ProjectProps } from "../interfaces/project-props.interface";

export class Project {
    constructor(
        public readonly _id: string,
        public name: string,
        public description: string | undefined,
        public active: boolean,
    ) {}

    static create(props: ProjectProps): Project {
        return new Project(
            props._id!,
            props.name,
            props.description,
            props.active ?? true,
        );
    }
}