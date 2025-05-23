import mongoose from 'mongoose';
import dotenv from 'dotenv';

import  { MONGO_URI } from './consts'

//Conexion a la base de datos
mongoose.set("strictQuery", false);
mongoose.set("strictPopulate", false);
mongoose
    .connect(MONGO_URI,{ 
        // useNewUrlParser: true,
        // useUnifiedTopology: true, 
    })
    .catch(e=>{
        console.log('Error de conexion:',e.message)
});


export const db = mongoose.connection;