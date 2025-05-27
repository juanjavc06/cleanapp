const menu = require('options-menu');

var fs = require('fs')
const mongoose = require('./index');


let seeders = './database/seeders'

if (!fs.existsSync(seeders))
    fs.mkdirSync(seeders)

/*
 * Funciones para random data
 */
module.exports = async function () {
    
    fs.readdir(seeders, function (err, seeders) {

         let logo = fs.readFileSync('./public/logo.txt', 'utf8')
         const title = () => `${logo} \n\n\nSeleccione cualquiera de las siguientes opciones`
         const callback = (Seeder) => async  () => {
             logo = ""
             await Seeder()
             console.log('\n\n\n\n')
             console.log('***************************************************')
             console.log('***************************************************')
             console.log('\t\t Menú de Opciónes')
             console.log('***************************************************')
             console.log('***************************************************')
             menu.single(title(), options, callback)
         }
         const options = []

        for (let index = 0; index < seeders.length; index++) {
            const seeder = seeders[index];
            // console.log("seeder",seeder)
            const seederContent = require('./seeders/' + seeder.replace('.js', ''))
            options.push({
                title: seeder + '  --  ' + (seederContent.title ? seederContent.title:'') +  (seederContent.description ?('\n' + seederContent.description):'') + '\n',
                action: callback(seederContent.seeder)
            })
        }
        
         options.push({
             title: " ----- SALIR DEL PROGRAMA ----- ",
             action: () => process.exit(1)
         })


         console.log('\t\t')
         menu.single(title(), options, callback);
         console.log('\t\t')
     })
}