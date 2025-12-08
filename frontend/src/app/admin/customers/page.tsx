"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Customer } from "@/features/customers/models/customer.model";
import { getCustomerPublicById } from "@/features/customers/services/customer.service";
import { Spin } from "@/components/spin";
import { FiDownload, FiEdit, FiFilter, FiTrash, FiUserPlus } from "react-icons/fi";
import { FilterSortBadgeList } from "@/features/filters/components/FilterSortsBadgeList";
import { Table } from "lucide-react";
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { usePagination } from "@/hooks/use-pagination";
import { useControls } from "@/features/filters/hooks/use-controls";
import { Tooltip, TooltipContent, TooltipTrigger } from "@radix-ui/react-tooltip";
import { MdOutlinePassword } from "react-icons/md";
import { PaginationLimitSelector, Paginator } from "@/components/ui/paginator";
import { FilterDrawer } from "@/features/filters";
import { AvatarUser } from "@/features/users/components/avatar-user";

export default function CustomersPage() {


  const {
    pagination,
    setPagination,
    updateMetaData,
    setFilter
  } = usePagination<Customer>()

  const {

    controls,
    removeControl,
    setFilterControl,

  } = useControls({
    onFilterChange: (key, value) => {

      console.log({ key, value })
      setPagination((prev) => ({
        ...prev,
        meta: {
          ...prev.meta,
          filters: {
            ...prev.meta.filters,
            [key]: value === undefined ? undefined : value,
            [key]: value === undefined ? undefined : value
          }
        }
      }))
    },

    onSortChange: (key, direction) => {
      // setPagination((prev) => {
      //   const newSorts = direction === undefined
      //     ? prev.meta.sorts.filter(s => Object.keys(s)[0] !== key)
      //     : [...prev.meta.sorts.filter(s => Object.keys(s)[0] !== key), { [key]: direction }]

      //   return {
      //     ...prev,
      //     meta: {
      //       ...prev.meta,
      //       sorts: newSorts,
      //     }
      //   }
      // })
    }
  })


  const [id, setId] = useState("");
  // const [loading, setLoading] = useState(false);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async () => {
    setError(null);
    setCustomer(null);
    if (!id) return;
    try {
      setLoading(true);
      const data = await getCustomerPublicById(id);
      setCustomer(data);
    } catch (e: any) {
      setError(e?.message || "Error al obtener el cliente");
    } finally {
      setLoading(false);
    }
  };

  const [loading, setLoading] = useState(false)
  const [userId, setUserId] = useState<string | undefined>()

  const [dialogUserOpen, setDialogUserOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [search, setSearch] = useState<string | undefined>()

  
  return (
    <Spin spinning={loading} fullscreen>
      <div className="space-y-4">
        <h1 className="text-xl font-semibold">Usuarios</h1>
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Input
              placeholder="Buscar usuarios..."
              value={search}
              onChange={(e) => {
                // setPagination({ search: e.target.value })
                // setSearch(e.target.value)
              }}
              className="w-full sm:w-64"
              suffix={<Button variant="ghost" />}
            />
            <Button
              variant="outline"
            // onClick={() => setDrawerOpen(true)}
            >
              <FiFilter className="mr-2" />
              Filtros
            </Button>
            <Button
              variant="outline"
            // onClick={() => handleExport('csv')}
            >
              <FiDownload className="mr-2" />
              Exportar
            </Button>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button
              variant="outline"
            // onClick={() => setDialogUserOpen(true)}
            >
              <FiUserPlus className="mr-2" />
              Agregar Usuario
            </Button>
          </div>
        </div>
        <FilterSortBadgeList
          controls={[]}
          onRemove={() => { }}
          onChange={() => { }}
        />
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
              </TableHead>
              <TableHead
                className="cursor-pointer select-none"
              // onClick={() => handleSort('name')}
              >
                Nombre
                {/* {sorts ? (sorts['name'] === 'asc' ? ' ▲' : sorts['name'] === 'desc' ? ' ▼' : '') : ''} */}
              </TableHead>
              <TableHead
                className="cursor-pointer select-none"
              // onClick={() => handleSort('familyName')}
              >
                Apellido
                {/* {sorts ? (sorts['familyName'] === 'asc' ? ' ▲' : sorts['familyName'] === 'desc' ? ' ▼' : '') : ''} */}
              </TableHead>
              <TableHead
                className="cursor-pointer select-none"
              // onClick={() => handleSort('email')}
              >
                Email
                {/* {sorts ? (sorts['email'] === 'asc' ? ' ▲' : sorts['email'] === 'desc' ? ' ▼' : '') : ''} */}
              </TableHead>
              <TableHead
                className="cursor-pointer select-none"
              // onClick={() => handleSort('active')}
              >
                Estatus
                {/* {sorts ? (sorts['active'] === 'asc' ? ' ▲' : sorts['active'] === 'desc' ? ' ▼' : '') : ''} */}
              </TableHead>
              <TableHead
                className="cursor-pointer select-none text-end"
              // onClick={() => handleSort('active')}
              >
                Acciones
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pagination.data.map((u) => (
              <TableRow key={u._id}>
                <TableCell>
                  {/* <AvatarUser user={u} /> */}
                </TableCell>
                <TableCell>
                  {u.name}
                </TableCell>
                <TableCell>{u.familyName}</TableCell>
                <TableCell>{u.email}</TableCell>
                <TableCell>{u.active ? "Activo" : "Inactivo"}</TableCell>
                <TableCell className="flex gap-2 justify-end">
                  <Tooltip >
                    <TooltipContent >
                      Editar el Usuario
                    </TooltipContent>
                    <TooltipTrigger>
                      <Button
                        onClick={() => {
                          // setDialogUserOpen(true);
                          // setUserId(u._id)
                        }}
                        variant="outline" size="icon" className="size-8">
                        <FiEdit />
                      </Button></TooltipTrigger>
                  </Tooltip>

                  <Tooltip >
                    <TooltipTrigger>
                      <Button variant="outline" size="icon" className="size-8">
                        <MdOutlinePassword />
                      </Button></TooltipTrigger>
                    <TooltipContent >
                      Recuperar la Contraseña
                    </TooltipContent>
                  </Tooltip>
                  <Tooltip >
                    <TooltipTrigger>
                      <Button variant="outline" size="icon" className="size-8">
                        <FiTrash />
                      </Button></TooltipTrigger>
                    <TooltipContent >
                      Eliminar el Usuario
                    </TooltipContent>
                  </Tooltip>
                  {/* 
                  <Button variant="outline" size="icon" className="size-8">
                    <FiEdit />
                  </Button> */}

                  {/* <Button
                    variant="outline"
                    size="sm"
                    className="rounded-sm"

                    title="Editar usuario"
                  >
                    Editar
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-sm"
                    onClick={() => handleExport('csv')}
                    title="Exportar usuario"
                  >
                    <FiUserPlus />
                  </Button> */}
                </TableCell>


              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="flex justify-between">
          <PaginationLimitSelector
            value={pagination.meta.limit}
            onChange={limit => updateMetaData({ limit: limit })}
          />
          <Paginator
            className="justify-end"
            meta={pagination.meta}
            onChangePage={page => updateMetaData({ page: page })}
          />
        </div>
        {/* <FilterDrawer
          title="Filtros"
          open={drawerOpen}
          onOpenChange={setDrawerOpen}
          filters={filterDefinitions}
          schema={filterSchema}
          onChange={handleFilterChange}
          onClear={() => {
            // throw new Error("Function not implemented.")
          }}
        /> */}
        {/* <UserDialog
          open={dialogUserOpen}
          onOpenChange={() => {
            setDialogUserOpen(false)
            setUserId(undefined)
          }}
          userId={userId}
          onSaved={(user: User) => {
            loadUsers()
            setDialogUserOpen(false)

          }}
        /> */}

      </div>
    </Spin>
    // <div className="flex flex-col gap-5 p-6">
    //   <div className="flex items-center justify-between">
    //     <div className="space-y-1">
    //       <h1 className="text-2xl font-semibold tracking-tight">Clientes</h1>
    //       <p className="text-sm text-muted-foreground">Consulta rápida por ID</p>
    //     </div>
    //   </div>

    //   <div className="flex items-center gap-2 max-w-xl">
    //     <Input
    //       placeholder="ID de cliente"
    //       value={id}
    //       onChange={(e) => setId(e.target.value)}
    //     />
    //     <Button onClick={handleSearch} disabled={loading || !id}>
    //       {loading ? "Buscando..." : "Buscar"}
    //     </Button>
    //   </div>

    //   {error && (
    //     <div className="rounded border border-destructive/50 bg-destructive/10 text-destructive px-3 py-2 text-sm">
    //       {error}
    //     </div>
    //   )}

    //   {customer && (
    //     <pre className="text-xs bg-muted p-3 rounded border overflow-auto">
    //       {JSON.stringify(customer, null, 2)}
    //     </pre>
    //   )}
    // </div>
  );
}
