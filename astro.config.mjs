import { defineConfig } from 'astro/config';

const configuredSite = process.env.LUCAND_SITE_URL;
const site = configuredSite ? new URL(configuredSite) : undefined;
if (site && (site.protocol !== 'https:' || site.href !== site.origin + '/')) {
  throw new Error('LUCAND_SITE_URL deve ser uma origem HTTPS sem caminho, credenciais ou parâmetros.');
}
if (process.env.LUCAND_PUBLIC === 'true' && !site) {
  throw new Error('LUCAND_SITE_URL é obrigatória para um build público.');
}

export default defineConfig({ output: 'static', site: site?.href });
