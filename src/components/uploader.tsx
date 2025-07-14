"use client"

import { getURLFile } from "@/lib/get-url-file"
import { FileModel } from "@/models/file"
import { useEffect, useState } from "react"

export type FileValue = File | FileModel | null | undefined

export interface UploaderProps {
    name: string
    value?: FileValue
    /** Devuelvo: File | FileModel | null (null = eliminado) */
    onChange: (value: FileValue) => void
    maxMB?: number
}

export default function Uploader({
    name,
    value,
    onChange,
    maxMB = 2,
}: UploaderProps) {


    console.log("value", value)
    const [preview, setPreview] = useState<string | null>(null)



    /* --- Sincroniza preview con value --- */
    useEffect(() => {
        // Limpia blob anterior
        return () => {
            if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview)
        }
    }, [preview])

    useEffect(() => {
        if (!value) {
            setPreview(null)
        } else if (value instanceof File) {
            setPreview(URL.createObjectURL(value))
        } else {
            setPreview(getURLFile(value))
        }
    }, [value])

    /* ---------- handlers ---------- */
    const handleSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return
        if (file.size > maxMB * 1024 ** 2) {
            alert(`Máx. ${maxMB} MB`)
            return
        }
        onChange(file) // parent recibe File (reemplaza FileModel)
    }

    // const handleDelete =

    /* ---------- render ---------- */
    return (
        <div className="relative w-full h-full">
            <label className="block w-full h-full border border-dashed rounded-md overflow-hidden cursor-pointer">
                {preview ? (
                    <img src={preview} alt="preview" className="w-full h-full object-cover" />
                ) : (
                    <span className="flex items-center justify-center w-full h-full text-xs text-gray-400">
                        Subir archivo
                    </span>
                )}
                <input
                    type="file"
                    name={name}
                    accept="image/*"
                    className="absolute inset-0 opacity-0"
                    onChange={handleSelect}
                />
                {value && (
                    <button
                        type="button"
                        onClick={(e) => {
                            e.preventDefault();
                            onChange(null) // parent sabrá que se eliminó
                        }}
                        title="Eliminar"
                        // bottom-1/2 right-1/2
                        style={{
                            right: '20px',
                            top: 0
                        }}
                        className={`
                            cursor-pointer 
                            absolute
                            translate-x-1/2 translate-y-1/2
                            bg-red-600 text-white rounded-full
                            w-6 h-6 text-xs flex items-center justify-center
                            shadow-md
                        `}>
                        ✕
                    </button>
                )}
            </label>
        </div>
    )
}
