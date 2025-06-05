import { UserProps } from "../interfaces/user-props.interface";
import { File } from "src/modules/storage/domain/entities/file.entity";



class FacebookAuth {
    constructor(){
        
    }
}

class GoogleAuth {
    constructor(){
        
    }
}

class AppleAuth {
    constructor(){
        
    }
}

class XAuth {
    constructor(){
        
    }
}

export class User {
    constructor(
        public _id: string,

        public name: string,
        public familyName: string,
        
        public email: string,
        public password: string,

        public avatar: File | null,
        public color: string,

        public active: boolean,
        
        // public facebook: FacebookAuth,
        // public google: GoogleAuth,
        // public apple: AppleAuth,
        // public x: XAuth,

        public readonly rolId: string,
    ) {}

    static create(userProps: UserProps) : User {
        return new User(
            userProps._id!,
            userProps.name,
            userProps.familyName,
            userProps.email,
            userProps.password,
            userProps.avatar ?? null,
            userProps.color!,
            userProps.active ?? true,
            userProps.rolId,
        );
    }
}
