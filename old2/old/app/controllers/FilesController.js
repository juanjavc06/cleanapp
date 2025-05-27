let fs = require('fs');
const mime = require('mime');

var CanvasPlus = require('pixl-canvas-plus');
var canvas = new CanvasPlus();



/**
 * @class FilesController.js
 * @description
 */

const storage = './storage/uploads/';

module.exports = class FilesController {

    /**
     * @static
     * @memberof FilesController
     *
     * @method add
     * @description
     * */
    static add = async (request, response) => {
        let file = request.files.file;

        //validacion
        if (file == undefined) return response.status(500).send({ message: "No es posible subir el archivo." })

        //obtner y cambiar el nombre de la imagen
        let fileSplit = file.name.split(".");
        let fileName = Math.random().toString(36).substring(2, 15) + "." + fileSplit[fileSplit.length - 1];

        //crear la carpeta storage si no existe
        if (!fs.existsSync(storage)) {
            fs.mkdirSync(storage, { recursive: true })
        }

        let path = storage + fileName;

        //mover el archivo a la carpeta
        file.mv(storage + `${fileName}`, err => {
            if (err) return response.status(500).send({ message: err })
            let tipo = mime.getType(fileName)

            if (tipo.includes('image')) {
                canvas.load(path, function (err) {
                    if (err) throw err;
                    canvas.trim();
                    canvas.write({ "format": fileSplit[fileSplit.length - 1] }, function (err, buf) {
                        if (err)
                            throw err;

                        fs.writeFileSync(path, buf)

                    });
                });
            } console.log('es imagen')



            return response.status(200).send({
                message: 'File upload',
                //Nombre del archivo en el servidor
                filename: fileName,
                //Nombre real del archivo.
                name: file.name,
            })
        })
    };


    /**
     * @static
     * @memberof FilesController
     *
     * @method add
     * @description Agrega una imagen de BASE 64. Le elimina los bordes para poder visualizarla completamente.
     * */
    static add64 = async ({ body }, response) => {
        let { data, name } = body
        let fileSplit = name.split(".");
        let fileName = Math.random().toString(36).substring(2, 15) + "." + fileSplit[fileSplit.length - 1];

        let path = storage + fileName;
        fs.writeFile(path, data, 'base64', function (err) {
            if (err) return response.status(500).send({ message: err })
            canvas.load(path, function (err) {
                if (err) throw err;
                canvas.trim();
                canvas.write({ "format": fileSplit[fileSplit.length - 1] }, function (err, buf) {
                    if (err) throw err;

                    // 'buf' will be a binary buffer containing final image...
                    fs.writeFileSync(path, buf);
                });
            });
            return response.status(200).send({
                message: 'File upload',
                filename: fileName
            })
        });
    };



    /**
     * @static
     * @memberof FilesController
     *
     * @method delete
     * @description
     * */
    static delete = async (request, response) => {

        console.log('file', request.body)

        fs.unlink(`./storage/uploads/${request.body.filename}`, function (err) {
            if (err) return response.status(500).send({
                message: 'El archivo no existe',
                filename: request.body.filename
            });
            return response.status(200).send({
                message: 'Archivo eliminado'
            })
        })
    };

    /**
     * @static
     * @memberof FilesController
     *
     * @method get
     * @description
     * */
    static get = async (request, response) => {
        let filename = request.params.filename;

        console.log('filename', filename)

        if (filename == undefined)
            return response.status(404);

        filename = `./storage/uploads/${filename}`;

        if (fs.existsSync(filename)) {


            fs.readFile(filename, function (err, data) {
                if (err) {
                    return response.status(404).end("File not found.");
                    // return res.end("File not found.");
                }
                return response
                    .header("Content-Type", mime.getType(filename))
                    .status(200)
                    .end(data);

            });

        } else {
            return response
                .status(403)
                .end("Forbidden.");
        }
    };
}