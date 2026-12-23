import type { APIRoute, GetStaticPaths } from 'astro';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { getBlogEntries, getMinutesRead } from '../../lib/editorial';
import { getCollection } from 'astro:content';
import { siteConfig } from '../../lib/site-config';

export const prerender = true;

export const getStaticPaths: GetStaticPaths = async () => {
  const [posts, guides] = await Promise.all([
    getBlogEntries(),
    getCollection('guides', ({ data }) => !data.draft),
  ]);
  return [
    ...posts.map((post) => ({ params: { slug: `blog/${post.id}` }, props: { title: post.data.title, category: post.data.category, kind: 'BLOG', minutesRead: 0, slug: post.id, entry: post } })),
    ...guides.map((guide) => ({ params: { slug: `guides/${guide.id}` }, props: { title: guide.data.title, category: 'guide', kind: 'GUIDE', minutesRead: 0, slug: guide.id } })),
  ];
};

export const GET: APIRoute = async ({ props }) => {
  const data = props as {
    title: string;
    category: string;
    kind: 'BLOG' | 'GUIDE';
    minutesRead: number;
    slug: string;
    entry?: Parameters<typeof getMinutesRead>[0];
  };
  const minutesRead = data.entry ? await getMinutesRead(data.entry) : 0;
  const fontPath = resolve(
    process.cwd(),
    'node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-600-normal.woff',
  );
  let fontData: Buffer;
  try {
    fontData = await readFile(fontPath);
  } catch {
    fontData = Buffer.alloc(0);
  }

  const svg = await satori(
    {
      type: 'div',
      props: {
        style: {
          width: '1200px',
          height: '630px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px',
          background: '#fffef9',
          color: '#181c18',
          border: '8px solid #181c18',
          fontFamily: 'Space Grotesk',
        },
        children: [
          {
            type: 'div',
            props: {
              style: { display: 'flex', alignItems: 'center', gap: '18px', fontSize: '32px' },
              children: [
                { type: 'div', props: { style: { width: '20px', height: '20px', background: '#075c4b' }, children: [] } },
                { type: 'div', props: { children: `${siteConfig.title.toUpperCase()} / ${data.kind}` } },
              ],
            },
          },
          {
            type: 'div',
            props: {
              style: { maxWidth: '1060px', fontSize: '72px', lineHeight: 1.05, fontWeight: 600 },
              children: data.title,
            },
          },
          {
            type: 'div',
            props: {
              style: { display: 'flex', justifyContent: 'space-between', borderTop: '4px solid #181c18', paddingTop: '22px', fontSize: '28px' },
              children: [
                { type: 'div', props: { children: `${data.category.toUpperCase()}${minutesRead ? ` / ${minutesRead} MIN READ` : ''}` } },
                { type: 'div', props: { style: { color: '#075c4b', fontSize: '56px' }, children: '●' } },
              ],
            },
          },
        ],
      },
    },
    {
      width: 1200,
      height: 630,
      fonts: fontData.byteLength
        ? [{
            name: 'Space Grotesk',
            data: fontData.buffer.slice(fontData.byteOffset, fontData.byteOffset + fontData.byteLength) as ArrayBuffer,
            weight: 600,
            style: 'normal',
          }]
        : [],
    },
  );
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
  return new Response(png as unknown as BodyInit, { headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=3600' } });
};
