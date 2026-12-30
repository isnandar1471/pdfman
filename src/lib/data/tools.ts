import {
  ExpandOutline,
  FileCirclePlusOutline,
  ImageOutline,
  RefreshOutline,
  ShareNodesOutline,
  TrashBinOutline
} from 'flowbite-svelte-icons';

import type { RouteId } from '$app/types';

export type IconComponent = typeof ExpandOutline;

export interface ToolMeta {
  id: string;
  title: string;
  desc: string;
  href: RouteId;
  soon: boolean;
  icon: IconComponent;
}

export const tools = [
  {
    id: 'merge',
    title: 'Gabungkan PDF',
    desc: 'Gabungkan beberapa file PDF menjadi satu dokumen.',
    href: '/merge',
    soon: false,
    icon: ExpandOutline
  },
  {
    id: 'split',
    title: 'Pisahkan PDF',
    desc: 'Pisahkan halaman PDF.',
    href: '/split',
    soon: false,
    icon: ShareNodesOutline
  },
  {
    id: 'rotate',
    title: 'Putar PDF',
    desc: 'Putar halaman PDF.',
    href: '/rotate',
    soon: true,
    icon: RefreshOutline
  },
  {
    id: 'delete',
    title: 'Hapus Halaman',
    desc: 'Buang halaman yang tidak perlu.',
    href: '/delete',
    soon: true,
    icon: TrashBinOutline
  },
  {
    id: 'img-to-pdf',
    title: 'Gambar ke PDF',
    desc: 'Ubah JPG/PNG jadi PDF.',
    href: '/img-to-pdf',
    soon: true,
    icon: ImageOutline
  },
  {
    id: 'pdf-to-img',
    title: 'PDF ke Gambar',
    desc: 'Ekspor halaman jadi gambar.',
    href: '/pdf-to-img',
    soon: true,
    icon: FileCirclePlusOutline
  }
] as const satisfies readonly ToolMeta[];

export type ToolId = (typeof tools)[number]['id'];

const toolById = Object.fromEntries(tools.map((tool) => [tool.id, tool])) as Record<
  ToolId,
  ToolMeta
>;

export function getToolById(id: ToolId): ToolMeta {
  return toolById[id];
}
