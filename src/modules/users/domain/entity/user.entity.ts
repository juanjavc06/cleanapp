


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
        public lastName: string,
        
        public email: string,
        public password: string,

        public avatar: string,
        public color: string,

        public facebook: FacebookAuth,
        public google: GoogleAuth,
        public apple: AppleAuth,
        public x: XAuth,
    ) {}
}

//FACEBOOK
//MESSENGER
//GOOGLE
//LINKEDIN
//APPLE

	/**
	 * Primer registro
	 * */
	// nombre
    // telefono
    // password
    // email
    // avatar
    // color
    // facebook: 
	// // Es la cuenta de empresa que creo esta cuenta. Si esta vacia, es que es una cuenta de empresa.-
	// parent_user: { type: ObjectId,
	// proyectos_permisos: [],
	// proyectos_all: { type: Boolean
	// rol_id: type: ObjectId,
	// activo: type: Boolean,