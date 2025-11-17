"use client"

import type { FC } from "react"

export type ProjectPreviewData = {
  name?: string
  description?: string
  content?: string
  imagePreviewUrl?: string
  bannerPreviewUrl?: string
}

interface ProjectDrawerPreviewProps {
  data: ProjectPreviewData
}

export const ProjectDrawerPreview: FC<ProjectDrawerPreviewProps> = ({ data }) => {
  const title = data.name?.trim() || "Tu título de proyecto"
  const desc = data.description?.trim() || "Una breve descripción del proyecto aparecerá aquí."
  const banner = data.bannerPreviewUrl ||
    "https://images.unsplash.com/photo-1496307042754-b4aa456c4a2d?q=80&w=1600&auto=format&fit=crop"
  const avatar = data.imagePreviewUrl || undefined

  return (
    <div className="border rounded-lg overflow-hidden bg-background ">
      <div className="relative h-40 sm:h-56 md:h-64 w-full">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={banner} alt="Banner" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        <div className="absolute bottom-3 left-4 right-4 text-white">
          <div className="flex items-end justify-between gap-4">
            <div className="min-w-0">
              <h2 className="text-xl sm:text-2xl font-semibold drop-shadow truncate">{title}</h2>
              <p className="text-xs sm:text-sm opacity-90 drop-shadow mt-1 line-clamp-2">{desc}</p>
            </div>
            <div className="shrink-0">
              {avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatar}
                  alt="Logo"
                  className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-full object-cover ring-2 ring-white/80 shadow"
                />
              ) : (
                <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-full bg-white/70 flex items-center justify-center text-black font-semibold ring-2 ring-white/80 shadow">
                  {title.charAt(0)}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="p-4 space-y-3">
        <h3 className="text-lg font-medium">Vista previa tipo Blog</h3>
        {data.content ? (
          <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: data.content }} />
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              Esta es una representación de cómo podría verse tu proyecto en un layout de blog con un banner superior y texto superpuesto.
            </p>
            <div className="space-y-2 text-sm leading-6">
              <p>
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Praesent vitae risus id neque pulvinar
                bibendum. Aenean in fermentum urna. Integer gravida, arcu non iaculis laoreet, arcu tortor
                varius nisl, id pretium lectus augue sed dolor.
              </p>
              <p>
                Sed sit amet ipsum a augue condimentum dictum. Cras non placerat tellus. Donec sed tellus nec
                erat dapibus vulputate. Fusce in nisl non lorem molestie ullamcorper.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

