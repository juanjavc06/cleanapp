import { RoleProps } from "./role.types";

export class RoleEntity {
    constructor(private readonly props: RoleProps){}

    get name(){
        return this.props.name;
    }

    get description(){
        return this.props.description;
    }

    get editable(){
        return this.props.editable;
    }

    get permissions(){
        return this.props.permissions;
    }

    toObject(): RoleProps {
        return { ...this.props };
    }
}
    
