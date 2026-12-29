export type Accent = 'orange' | 'yellow' | 'green' | 'purple' | 'cyan' | 'pink';
export interface Item { name: string; icon: string; detail?: string; badge?: string; }
export interface Group { title: string; accent: Accent; items: Item[]; }

export const skills: Group[] = [
  { title: 'Backend & Languages', accent: 'green', items: [
    { name: 'Java', icon: 'devicon:java' }, { name: 'Spring', icon: 'simple-icons:spring' },
    { name: 'Python', icon: 'devicon:python' }, { name: 'Django', icon: 'simple-icons:django' },
    { name: 'TypeScript', icon: 'devicon:typescript' }, { name: 'Go', icon: 'devicon:go' },
  ] },
  { title: 'Cloud, Infra & DevOps', accent: 'orange', items: [
    { name: 'GCP', icon: 'simple-icons:googlecloud' }, { name: 'Kubernetes', icon: 'simple-icons:kubernetes' },
    { name: 'Docker', icon: 'simple-icons:docker' }, { name: 'GitHub Actions', icon: 'simple-icons:githubactions' },
    { name: 'Terraform', icon: 'simple-icons:terraform' }, { name: 'Proxmox', icon: 'simple-icons:proxmox' },
  ] },
  { title: 'Data & Messaging', accent: 'cyan', items: [
    { name: 'PostgreSQL', icon: 'simple-icons:postgresql' }, { name: 'Kafka', icon: 'simple-icons:apachekafka' },
    { name: 'Redis', icon: 'simple-icons:redis' }, { name: 'SQL', icon: 'lucide:database' },
  ] },
  { title: 'Architecture, Frontend & Testing', accent: 'purple', items: [
    { name: 'System Design', icon: 'lucide:network' }, { name: 'Astro', icon: 'simple-icons:astro' },
    { name: 'CSS', icon: 'simple-icons:css' }, { name: 'Testing', icon: 'lucide:flask-conical' },
  ] },
];

export const hardware: Group[] = [
  { title: 'Workstation & Peripherals', accent: 'orange', items: [
    { name: 'MacBook Pro', detail: 'M4 Pro · 48GB', icon: 'simple-icons:apple' },
    { name: 'AOC CU34G2XPD', detail: '34-inch display', icon: 'lucide:monitor' },
    { name: 'Keychron K2 Pro', icon: 'lucide:keyboard' },
    { name: 'MX Master 3', icon: 'simple-icons:logitech' },
  ] },
  { title: 'Mobile & Audio', accent: 'yellow', items: [
    { name: 'iPhone 18 Pro Max', icon: 'simple-icons:apple' },
    { name: 'AirPods Pro', detail: '2nd generation', icon: 'simple-icons:apple' },
    { name: 'Beats Studio Pro', icon: 'simple-icons:beats' },
    { name: 'iPad', detail: '2017', badge: 'STILL KICKING', icon: 'simple-icons:apple' },
  ] },
];

export const software: Group[] = [
  { title: 'Editors & AI', accent: 'green', items: [
    { name: 'IntelliJ', icon: 'simple-icons:intellijidea' }, { name: 'PyCharm', icon: 'simple-icons:pycharm' },
    { name: 'VS Code', icon: 'devicon:vscode' }, { name: 'Sublime Text', icon: 'simple-icons:sublimetext' },
    { name: 'GitHub Copilot', icon: 'simple-icons:githubcopilot' },
  ] },
  { title: 'Terminal, Containers & APIs', accent: 'purple', items: [
    { name: 'Ghostty', icon: 'simple-icons:ghostty' }, { name: 'Rancher Desktop', icon: 'simple-icons:rancher' },
    { name: 'Bruno', icon: 'simple-icons:bruno' }, { name: 'DevToys', icon: 'lucide:wrench' },
  ] },
  { title: 'Knowledge, Comms & Browsers', accent: 'cyan', items: [
    { name: 'Obsidian', icon: 'simple-icons:obsidian' }, { name: 'Slack', icon: 'simple-icons:slack' },
    { name: 'Brave', icon: 'simple-icons:brave' }, { name: 'Chrome', icon: 'simple-icons:googlechrome' },
  ] },
];

export const homelabLayers: Group[] = [
  { title: 'Core Infrastructure & Orchestration', accent: 'orange', items: [
    { name: 'Proxmox VE', icon: 'simple-icons:proxmox' }, { name: 'k3s', icon: 'simple-icons:k3s' },
    { name: 'corosync-qnetd', icon: 'lucide:server' }, { name: 'MetalLB', icon: 'lucide:network' },
    { name: 'Traefik / Ingress NGINX', icon: 'simple-icons:nginx' }, { name: 'cert-manager', icon: 'lucide:badge-check' },
  ] },
  { title: 'Data, Storage & Backups', accent: 'cyan', items: [
    { name: 'CloudNativePG', icon: 'simple-icons:postgresql' }, { name: 'Redis', icon: 'simple-icons:redis' },
    { name: 'MinIO', icon: 'simple-icons:minio' }, { name: 'PocketBase', icon: 'simple-icons:pocketbase' },
    { name: 'Proxmox Backup Server', icon: 'simple-icons:proxmox' }, { name: 'rclone / restic', icon: 'simple-icons:rclone' },
  ] },
  { title: 'Security, Identity & Networking', accent: 'pink', items: [
    { name: 'Authentik / Keycloak', icon: 'simple-icons:authentik' }, { name: 'Infisical / OpenBao', icon: 'simple-icons:openbao' },
    { name: 'External Secrets Operator', icon: 'lucide:key-round' }, { name: 'SOPS + age', icon: 'lucide:lock-keyhole' },
    { name: 'AdGuard Home / Pi-hole', icon: 'simple-icons:adguard' }, { name: 'Tailscale / WireGuard / Cloudflare Tunnel', icon: 'simple-icons:tailscale' },
  ] },
  { title: 'Management, GitOps & CI/CD', accent: 'purple', items: [
    { name: 'Flux CD / Argo CD', icon: 'simple-icons:argo' }, { name: 'Terraform / OpenTofu', icon: 'simple-icons:terraform' },
    { name: 'Ansible', icon: 'simple-icons:ansible' }, { name: 'Self-hosted GitHub Actions runner', icon: 'simple-icons:githubactions' },
    { name: 'GHCR / Zot', icon: 'simple-icons:github' }, { name: 'Stakater Reloader', icon: 'lucide:refresh-cw' },
    { name: 'Renovate / Dependabot', icon: 'simple-icons:renovate' },
  ] },
  { title: 'Monitoring, Alerting & Power', accent: 'yellow', items: [
    { name: 'kube-prometheus-stack / VictoriaMetrics', icon: 'simple-icons:prometheus' },
    { name: 'Loki', icon: 'simple-icons:grafana' }, { name: 'Alertmanager', icon: 'lucide:bell-ring' },
    { name: 'Node Exporter', icon: 'simple-icons:prometheus' }, { name: 'NUT', icon: 'lucide:battery-charging' },
  ] },
  { title: 'Applications, Media & Dev Tools', accent: 'green', items: [
    { name: 'Vaultwarden', icon: 'simple-icons:vaultwarden' }, { name: 'Linkwarden / Karakeep', icon: 'lucide:bookmark' },
    { name: 'Audiobookshelf', icon: 'simple-icons:audiobookshelf' }, { name: 'Calibre-Web / Kavita', icon: 'lucide:book-open' },
    { name: 'code-server', icon: 'devicon:vscode' }, { name: 'OpenCode', icon: 'lucide:terminal' },
    { name: 'Obsidian + Gemini Scribe / EVC Local Sync', icon: 'simple-icons:obsidian' },
  ] },
];
