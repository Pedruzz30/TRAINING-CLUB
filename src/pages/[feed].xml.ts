import type { APIRoute } from 'astro';
import { site } from '../data/site';

export function getStaticPaths() {
  return site.preview ? [] : [{ params: { feed: 'sitemap' } }];
}

export const GET: APIRoute = ({ site: origin }) => {
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${origin?.href}</loc></url></urlset>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
