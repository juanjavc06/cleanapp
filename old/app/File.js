const fs = require("fs");

const mongoose = require("mongoose");


const StorageLocations = {
    Proyectos: {
        Logos: "./storage/proyectos/logos",
        Planos: "./storage/proyectos/planos",
        Images: "./storage/proyectos/images",
        Firmas: "./storage/proyectos/firmas"
    },
    Usuarios: {
        Avatar: "./storage/usuarios/avatar",
    },
    Prospectos:{
        Adjuntos:'./storage/prospectos/adjuntos',
        Chat: './storage/prospectos/chat'
    },
    RedesSociales: {
        Avatar: "./storage/redes-sociales/avatar",
    },
    EmailsTemplates: {
        Images: "./storage/email-templates/images",
        Templates: "./storage/email-templates/templates",
    }
}


function createStorageDirectories(StorageLocations) {
    for (let storageLocation in StorageLocations)
        if (typeof StorageLocations[storageLocation] === "object")
            createStorageDirectories(StorageLocations[storageLocation]);
        else if (!fs.existsSync(StorageLocations[storageLocation]))
            fs.mkdirSync(StorageLocations[storageLocation], {
                recursive: true,
            });
}
createStorageDirectories(StorageLocations);


class File {

    path = null;
    file = null;
    name = null;

    constructor({ name, file, path }) {
        this.name = name;
        this.file = file;
        this.path = path
    }

    get = async (resize = false) =>
        new Promise((resolve, reject) => {
            const { path, file, name } = this
            let location = path + "/" + file

            if (fs.existsSync(location)) {
                if (resize)
                    return sharp(location)
                        .rotate()
                        .resize(1000)
                        .toBuffer()
                        .then((data) => {
                            resolve(data);
                        })
                        .catch((err) => {
                            reject(err);
                        });
                else
                    fs.readFile(location, function (err, data) {
                        if (err) return reject(err);
                        return resolve(data);
                    });
            } else {
                return reject("File not found");
            }
        })

    update = async (...params) =>
        new Promise(async (resolve, reject) => {
            let location = this.path + "/" + this.file;
            try {
                const file = await File.add(...params)
                if (fs.existsSync(location))
                    fs.unlinkSync(location)

                console.log("file", file)
                resolve(file)
            } catch (err) {
                console.log(err)
                reject(err)
            }
        });

    delete = () => {
        console.log("DELETE")
        let location = this.path + "/" + this.file;
        try {
            fs.unlinkSync(location)
        } catch (error) {
            console.log("error", error)
        }
        return undefined;
    }

    exists = () => {
        let location = this.path + "/" + this.file;
        return fs.existsSync(location)
    }

    static add = async (file, { path = "/storage", uid = null } = {}) =>
        new Promise((resolve, reject) => {

            console.log("CREATE")
            let seed = Math.random().toString(36).substring(2, 15);
            let fileSplit = file.name.split(".");
            let fileName = seed + ((uid == null) ? "." + fileSplit[fileSplit.length - 1] : "_" + uid + "." + fileSplit[fileSplit.length - 1])

            let fullpath = path + `/${fileName}`
            if (file?.mv)
                return file.mv(fullpath, (err) => {
                    if (err) reject(err);
                    //Quitamos parantesis del nombre
                    file.name = file.name.replace('(', '')
                    file.name = file.name.replace(')', '')

                    resolve(new File({
                        name: file.name,
                        file: fileName,
                        path
                    }));
                })
            else
                fs.writeFile(fullpath, file.buffer, (err) => {
                    resolve(new File({
                        name: file.name,
                        file: fileName,
                        path
                    }));
                })
        })



    /**
    *
    *
    * @static
    * @param {*} file Es el archivo nuevo, puede ser undefined para que se borre el anterior
    * @param {*} content Es el BODY del archivo, se usa para saber si ya existe o no.
    * @param {*} oldFile Es el archivo antiguo de tipo file, almacenado en la BASE de datos.
    * @param {*} options Son las opciones para hacer el guardado. 
    * @memberof File
    */
    static update = (file, content, oldFile, options) => {
        if (file)
            //Si el campo es un elemento de FILE, significa que hay un archivo antiguo, se elimina el anterior para crear el nuevo (se actualiza)
            if (oldFile instanceof File)
                return oldFile.update(file, options)
            else
                //Si no, entonces no hay ningun archivo, se crea
                return File.add(file, options)
        //Si no hay ningun archivo, no hay nada en el contenido y hay un archivo previo, significa que el archivo fue borrado, lo eliminamos-
        else if (!file && !content && Boolean(oldFile))
            return oldFile.delete()

        // Si no hay nada que hacer, pasamos el antiguo archivo tal cual
        return oldFile;
    }

}

class FileSchemaType extends mongoose.SchemaType {
    
    constructor(key, options) {
        super(key, options, "File");
    }

    cast = function (elem) {
        if (elem instanceof File)
            return elem
        return new File(elem)
    }
}
mongoose.Schema.Types.FileSchemaType = FileSchemaType;
module.exports = {
    File,
    FileSchemaType,
    StorageLocations,
}