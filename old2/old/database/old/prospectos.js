const db = require('..');

module.exports = {

    seeder: async function () {
        const prospectos = db.collection("prospectos");
        const result = await prospectos.createIndex({ proyecto_id: 1, estatus_id: 1 });
        console.log(`Index created: ${result}`);

    }
}
