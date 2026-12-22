export type ProjectStatus = 'live' | 'in-progress' | 'coming';

export interface Project {
  id: string;
  title: string;
  tagline: string;
  description: string;
  status: ProjectStatus;
  /** True when this is a labelled sample/placeholder slot, not a built project. */
  sample?: boolean;
  stack: string[];
  accent: string;
  liveUrl?: string;
  repoUrl?: string;
}

export const projects: Project[] = [
  {
    id: 'task-board',
    title: 'Task Board',
    tagline: 'Kanban board with drag and drop',
    description:
      'A four-column Kanban board: drag tasks between To Do, In Progress, Review and Done, with search, priority filter, due dates and localStorage persistence.',
    status: 'live',
    stack: ['React', 'Vite', 'TypeScript'],
    accent: '#f472a0',
    liveUrl: 'https://haleema-sadia-00.github.io/task-board-react/',
    repoUrl: 'https://github.com/Haleema-sadia-00/task-board-react',
  },
  {
    id: 'storefront',
    title: 'Northwind Store',
    tagline: 'Demo e-commerce storefront',
    description:
      'A clearly labelled demo store: product search, category filters, sorting, cart with promo code, checkout validation and order confirmation. No real payments.',
    status: 'live',
    stack: ['React', 'Vite', 'TypeScript'],
    accent: '#38bdf8',
    liveUrl: 'https://haleema-sadia-00.github.io/ecommerce-storefront-react/',
    repoUrl: 'https://github.com/Haleema-sadia-00/ecommerce-storefront-react',
  },
  {
    id: 'tapmate',
    title: 'TapMate',
    tagline: 'Flutter app — in progress',
    description:
      'My final-year Flutter project, still being finished. It is not live and has no users yet — this card will get a demo link when it is ready.',
    status: 'in-progress',
    stack: ['Flutter', 'Dart'],
    accent: '#a78bfa',
    repoUrl: 'https://github.com/Haleema-sadia-00/TapMate',
  },
  {
    id: 'agent-control-room',
    title: 'Agent Control Room',
    tagline: 'Flagship coming next · sample slot',
    description:
      'Planned flagship from my 50-project playbook: watch, approve and stop AI agents on a 3D operations floor. Sample slot — not built yet.',
    status: 'coming',
    sample: true,
    stack: ['React Three Fiber', 'AI agents', 'MCP'],
    accent: '#34d399',
  },
  {
    id: 'mcp-server-kit',
    title: 'MCP Server Kit',
    tagline: 'Coming next · sample slot',
    description:
      'Planned next build: a secure, documented Model Context Protocol server with permissions. Sample slot — not built yet.',
    status: 'coming',
    sample: true,
    stack: ['TypeScript', 'Node.js', 'MCP'],
    accent: '#fbbf24',
  },
  {
    id: 'product-configurator',
    title: '3D Product Configurator',
    tagline: 'Flagship coming · sample slot',
    description:
      'Planned flagship: configure furniture or shoes in real-time 3D in the browser. Sample slot — not built yet.',
    status: 'coming',
    sample: true,
    stack: ['Three.js', 'React Three Fiber'],
    accent: '#fb7185',
  },
];

export type ProjectFilter = 'all' | ProjectStatus;

export function filterProjects(list: Project[], filter: ProjectFilter): Project[] {
  if (filter === 'all') return list;
  return list.filter((p) => p.status === filter);
}

export const statusLabel: Record<ProjectStatus, string> = {
  live: 'Live demo',
  'in-progress': 'In progress',
  coming: 'Coming · sample',
};
