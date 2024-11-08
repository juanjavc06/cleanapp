const mongoose = require('mongoose');
const dotenv = require('dotenv');


//Conexion a la base de datos
mongoose.set("strictQuery", false);
mongoose.set("strictPopulate", false);
mongoose
    .connect(process.env.DB,{ 
    	useNewUrlParser: true,
    	useUnifiedTopology: true, 
        
    })
    .catch(e=>{
        console.log('Error de conexion:',e.message)
});
const db = mongoose.connection;


module.exports = db;