/**
 * Sitios en producción: una ficha enlazada por sitio.
 */
import type { LiveSite } from '../config/profile.ts';
import { arrowUpRight, heartbeat, n, svgDocument, text } from '../core/svg.ts';
import { fit, wrap } from '../core/text.ts';
import type { CardContext } from './context.ts';

export function renderLiveSite({ theme: t, ui, vp }: CardContext, site: LiveSite, index: number): string {
  const mobile = vp === 'mobile';
  const W = mobile ? 200 : 490;
  const H = mobile ? 150 : 132;
  const PAD = mobile ? 16 : 26;
  const inner = W - PAD * 2;
  const domain = site.href.replace('https://', '');

  const badge = [
    `<circle cx="${PAD + 4}" cy="${mobile ? 24 : 28}" r="3.5" fill="${t.accentFill}"/>`,
    `<circle class="pulse" style="animation-delay:${n(index * 0.4)}s" cx="${PAD + 4}" cy="${mobile ? 24 : 28}" r="3.5" stroke="${t.accent}" stroke-width="1.2"/>`,
    text(PAD + 15, mobile ? 28 : 32, ui.live.badge, { cls: 'm7', size: mobile ? 11 : 10.5, fill: t.accent, spacing: 1.4 }),
  ].join('');

  const arrow = mobile
    ? `<circle cx="${W - 24}" cy="24" r="12" fill="${t.panelAlt}" stroke="${t.line}"/>${arrowUpRight(W - 28, 20, 8, t.accent)}`
    : `<circle cx="${W - 40}" cy="34" r="16" fill="${t.panelAlt}" stroke="${t.line}"/>${arrowUpRight(W - 45, 29, 10, t.accent)}`;

  const content = mobile
    ? [
        ...wrap(site.name, 'display-700', 17, inner)
          .slice(0, 2)
          .map((line, i) => text(PAD, 62 + i * 20, line, { cls: 'd7', size: 17, fill: t.ink, spacing: -0.2 })),
        ...wrap(site.kind, 'mono-400', 10.5, inner)
          .slice(0, 2)
          .map((line, i) => text(PAD, 104 + i * 14, line, { cls: 'm4', size: 10.5, fill: t.inkMute })),
      ]
    : [
        text(PAD, 72, fit(site.name, 'display-700', 26, inner - 60), { cls: 'd7', size: 26, fill: t.ink, spacing: -0.4 }),
        text(PAD, 94, fit(site.kind, 'mono-400', 12, inner), { cls: 'm4', size: 12, fill: t.cyan }),
        text(W - PAD, 94, fit(domain, 'mono-400', 11, inner / 2), { cls: 'm4', size: 11, fill: t.inkMute, anchor: 'end' }),
      ];

  // Pulso tipo monitor al pie de la ficha: el sitio está vivo.
  const beatY = H - (mobile ? 14 : 13);
  const beat = [
    `<path d="${heartbeat(PAD, beatY, inner, mobile ? 7 : 8)}" stroke="${t.line}" stroke-width="1.2" stroke-linejoin="round"/>`,
    `<path class="beat" style="animation-delay:${n(index * 0.5)}s" d="${heartbeat(PAD, beatY, inner, mobile ? 7 : 8)}" stroke="${t.accent}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" pathLength="100" stroke-dasharray="22 78"/>`,
  ].join('');

  const body = [
    `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="14" fill="${t.panel}" stroke="${t.line}" stroke-width="1.5"/>`,
    beat,
    `<rect class="edge" x="1" y="1" width="${W - 2}" height="${H - 2}" rx="14" stroke="${t.accent}" stroke-width="1.5" pathLength="100" stroke-dasharray="8 92"/>`,
    badge,
    arrow,
    content.join(''),
  ].join('');

  const css = `
.beat{animation:beat 2.8s linear infinite}
@keyframes beat{from{stroke-dashoffset:22}to{stroke-dashoffset:-78}}
.edge{animation:edge 7s linear ${n(index * 1.1)}s infinite}
@keyframes edge{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}
.pulse{transform-box:fill-box;transform-origin:center;animation:pulse 1.8s ease-out infinite}
@keyframes pulse{from{transform:scale(1);opacity:.9}to{transform:scale(2.6);opacity:0}}`;

  return svgDocument({
    width: W,
    height: H,
    title: `${site.name} — ${ui.live.badge}`,
    desc: `${site.kind}. ${domain}`,
    theme: t,
    fonts: ['display-700', 'mono-400', 'mono-700'],
    css,
    body,
  });
}
