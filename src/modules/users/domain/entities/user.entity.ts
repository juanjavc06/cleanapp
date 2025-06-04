import { UserProps } from "../interfaces/user-props.interface";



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

        public avatar: string,
        public color: string,
        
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
            userProps.avatar!,
            userProps.color!,
            userProps.rolId,
        );
    }
}
