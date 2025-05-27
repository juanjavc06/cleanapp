import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server'; // Simula una instancia real de MongoDB en memoria
import * as SpaceService from './space.service'; // Importamos las funciones del servicio
import Space from './space.model'; // Importamos el modelo Space para validaciones

describe('Space Service', () => {
  let mongo: MongoMemoryServer;

  // Antes de ejecutar cualquier prueba, levantamos una instancia de MongoDB en memoria
  beforeAll(async () => {
    mongo = await MongoMemoryServer.create(); // Crea el servidor de prueba
    const uri = mongo.getUri(); // URI de conexión a esa instancia
    await mongoose.connect(uri); // Conectamos Mongoose a la instancia temporal
  });

  // Después de todas las pruebas, desconectamos y cerramos MongoDB en memoria
  afterAll(async () => {
    await mongoose.disconnect();
    await mongo.stop();
  });

  // Después de cada prueba individual, limpiamos la colección para evitar interferencias
  afterEach(async () => {
    await Space.deleteMany({});
  });

  // ✔️ Prueba: crear un espacio correctamente
  it('debe crear un espacio correctamente', async () => {
    const espacio = await SpaceService.create({
      nombre: 'Marketing',
      descripcion: 'Departamento de marketing',
      usuarios: []
    });

    expect(espacio).toHaveProperty('_id'); // Verificamos que se haya generado un ID
    expect(espacio.nombre).toBe('Marketing'); // Validamos que el campo nombre esté correcto
  });

  // ✔️ Prueba: paginar los espacios correctamente
  it('debe paginar espacios', async () => {
    // Creamos 2 espacios para probar la paginación
    await SpaceService.create({ nombre: 'A', descripcion: '', usuarios: [] });
    await SpaceService.create({ nombre: 'B', descripcion: '', usuarios: [] });

    const results = await SpaceService.paginate({ limit: 1, page: 2 });

    expect(results).toHaveLength(1); // Solo debe haber un resultado en la segunda página
    expect(results[0].nombre).toBe('B'); // El resultado debe ser el segundo espacio
  });

  // ✔️ Prueba: encontrar un espacio por filtro
  it('debe encontrar un espacio por nombre', async () => {
    await SpaceService.create({ nombre: 'Ventas', descripcion: '', usuarios: [] });

    const space = await SpaceService.find({ nombre: 'Ventas' });

    expect(space).not.toBeNull(); // El espacio debe existir
    expect(space?.nombre).toBe('Ventas'); // El nombre debe coincidir
  });

  // ✔️ Prueba: actualizar un espacio existente
  it('debe actualizar un espacio', async () => {
    const space = await SpaceService.create({ nombre: 'Ops', descripcion: '', usuarios: [] });

    const actualizado = await SpaceService.update(
      { _id: space._id },
      { descripcion: 'Operaciones' }
    );

    expect(actualizado.descripcion).toBe('Operaciones'); // Verificamos que el cambio se haya guardado
  });

  // ✔️ Prueba: eliminar un espacio
  it('debe eliminar un espacio', async () => {
    const space = await SpaceService.create({ nombre: 'Temporal', descripcion: '', usuarios: [] });

    const deleted = await SpaceService.deleteOne({ _id: space._id });

    expect(deleted).not.toBeNull(); // Confirmamos que fue eliminado
    const found = await SpaceService.find({ _id: space._id });
    expect(found).toBeNull(); // Ya no debe encontrarse
  });

  // ⚠️ Prueba: intentar actualizar un espacio que no existe
  it('debe lanzar error si no se encuentra el espacio para actualizar', async () => {
    const fakeId = new mongoose.Types.ObjectId(); // Generamos un ID que no existe
    await expect(
      SpaceService.update({ _id: fakeId }, { nombre: 'Nuevo' })
    ).rejects.toThrow('Espacio no encontrado para actualizar.'); // Verificamos que lance el error definido
  });
});
