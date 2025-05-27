export type PermissionType = {
    name: string,
    title: string,
    description: string,
    required: string[],
    permissions: PermissionType[]
}
