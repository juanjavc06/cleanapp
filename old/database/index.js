//IMPORTACION DE LIBRERIAS
const mongoose = require('mongoose');
const dotenv = require('dotenv');

//Configura las variables del .env para acceder a ellas.
dotenv.config();


//Conexion a la base de dtos
mongoose
    .connect(process.env.DB_CONNECT,{ 
    	useNewUrlParser: true,
    	useUnifiedTopology: true, 
    })
    .catch(e=>{
        console.log('Error de conexion:',e.message)
    });

const mongoosePaginate = require('mongoose-paginate-v2');
mongoosePaginate.paginate.options = {
    customLabels: {
        totalDocs: 'total',
        docs: 'data',
        limit: 'limit',
        page: 'page',
        nextPage: 'next',
        prevPage: 'prev',
        totalPages: 'pages',
    },
    collation: { locale: 'es' }
};


mongoose.Types.Decimal128.prototype.toJSON = function (){
    return parseFloat(this.toString())
}


mongoose.Types.Decimal128.prototype.toFloat = function (){
    return parseFloat(this.toString())
}

const db = mongoose.connection;


module.exports = db;
