import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { createRole, deleteRole, updateRole, paginateRoles, getRole } from '../auth/services/role.service';
import RoleModel from '../auth/models/role.model';

describe('Role Service', () => {

    //Quiero probar que el servicio de roles funcione correctamente.
    //Necesito crear, y eliminar roles.
    //Necesito actualizar el arbol de roles,
    //Necesito obtener y paginar la lista de roles

    const permission = [
        {
            name: "Permiso Test",
            title: "permiso-test",
            description: "Este es un permiso de test",
            required: [],
            permissions: [
                {
                    name: "Permiso Test1",
                    title: "permiso-test1",
                    description: "Este es un permiso de test1",
                    required: [],
                    permissions: []
                }
            ]
        }
    ];


    let mongo: MongoMemoryServer;

    beforeAll(async () => {
        mongo = await MongoMemoryServer.create();
        await mongoose.connect(mongo.getUri());
    });

    afterAll(async () => {
        await mongoose.connection.dropDatabase();
        await mongoose.connection.close();
        await mongo.stop();
    });


    beforeEach(async () => {
        await RoleModel.deleteMany({});
    });

    it("Debe crear un rol", async () => {
        const role = await createRole({
            name: "Role Test",
            description: "Role Test",
            editable: true,
            permissions: permission,
        });

        expect(role).toBeDefined();
        expect(role).toHaveProperty('_id');
        expect(role.name).toBe('Role Test');
    });

    it("Debe eliminar el rol", async () => {

        const role = await createRole({
            name: "Role Test",
            description: "Role Test",
            editable: true,
            permissions: permission,

        });

        const deletedRole = await deleteRole(role._id.toString());
        // console.log('deletedRole', deletedRole);
        expect(deletedRole).toBeDefined();
    });

    //Actualizar el rol
    it("Debe actualizar el rol", async () => {
        const role = await createRole({
            name: "Role Test",
            description: "Role Test",
            editable: true,
            permissions: permission,

        });

        const updatedRoleResult = await updateRole(role._id.toString(), {
            name: "Role Test 2",
            description: "Role Test 2",
            editable: false,
            permissions: [
                ...permission,
                {
                    name: "Permiso Test3",
                    title: "permiso-test3",
                    description: "Este es un permiso de test3",
                    required: ["permiso-test1"],
                    permissions: []
                }
            ],
        });
        // console.log('updatedRole', updatedRoleResult);

        // expect(updatedRoleResult?.matchedCount).toBe(1);
        expect(updatedRoleResult).toBeDefined();
        expect(updatedRoleResult).toMatchObject({
            name: "Role Test 2",
            description: "Role Test 2",
            editable: false,
            permissions: expect.arrayContaining([
                expect.objectContaining({
                    name: "Permiso Test3",
                    description: "Este es un permiso de test3"
                })
            ])
        });
    });

    it("Debe obtener el rol", async () => {
        const role = await createRole({
            name: "Role Test",
            description: "Role Test",
            editable: true,
            permissions: permission,
        });

        const roleResult = await getRole(role._id.toString());
        expect(roleResult).toBeDefined();
        expect(roleResult).toMatchObject({
            name: "Role Test",
            description: "Role Test",
            editable: true,
            permissions: expect.arrayContaining([
                expect.objectContaining({
                    name: "Permiso Test",
                    description: "Este es un permiso de test"
                })
            ])
        });
    });
    

    it("Debe obtener y paginar los roles", async () => {

        for (let i = 0; i < 30; i++) {
            await createRole({
                name: "Role Test",
                description: "Role Test",
                editable: true,
                permissions: permission,
            });
        }

        const roles = await paginateRoles({
            page: 1,
            limit: 10,
            sort: { createdAt: -1 },
        }, {});

        expect(roles).toBeDefined();
        expect(roles.data).toHaveLength(10);
    });


    it("Debe obtener y paginar los roles con filtro", async () => {
        const rolesprev = await paginateRoles({
            page: 1,
            limit: 10,
            sort: { createdAt: -1 },
        }, { name: "Role Test" });


        for (let i = 0; i < 30; i++) {
            await createRole({
                name: "Role Test",
                description: "Role Test",
                editable: true,
                permissions: permission,
            });
        }

        const roles = await paginateRoles({
            page: 1,
            limit: 10,
            sort: { createdAt: -1 },
        }, { name: "Role Test" });

        expect(roles).toBeDefined();
        expect(roles.data).toHaveLength(10);
        expect(roles.pages).toBe(3);
        expect(roles.page).toBe(1);
        expect(roles.total).toBe(30);
        expect(roles.limit).toBe(10);
        expect(roles.next).toBe(2);
        expect(roles.prev).toBe(null);
    });

});