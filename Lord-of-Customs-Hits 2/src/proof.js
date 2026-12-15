import {drawAlbum} from './print.js';
import { QrCode, QrSegment, Ecc } from '@rc-component/qrcode/es/libs/qrcodegen';
import { types, validLink } from './model.js';
import { art } from './client.js';
const fit = (ctx, text, width, sz, family, weight = 'normal') => {
  do {
    ctx.font = weight + ' ' + sz + 'px ' + family;
    sz -= 2;
  } while (ctx.measureText(text).width > width && sz > 14);
};
export async function proof(d, back = false) {
  const canvas = document.createElement('canvas'),
    ctx = canvas.getContext('2d'),
    pol = d.type === types[0],
    book = d.type === types[1];
  const w = canvas.width = book ? 2100 : pol ? d.option.startsWith('Large') ? 1280 : 1200 : 1500,
    h = canvas.height = book ? 3000 : pol ? 1600 : 1500;
  let image = new Image();
  image.src = art(back ? d.back : d.front);
  await image.decode();
  if (!back && d.layout==='album') drawAlbum(ctx,d,image);
  else {
  ctx.fillStyle = d.frame || '#fff';
  ctx.fillRect(0, 0, w, h);
  let m = pol ? w * .05 : 0,
    bw = w - 2 * m,
    bh = pol ? bw : h,
    scale = Math.max(bw / image.naturalWidth, bh / image.naturalHeight) * ((back ? d.backZoom : d.zoom) || 100) / 100;
  let px = ((back ? d.backX : d.x) ?? 50) / 100,
    py = ((back ? d.backY : d.y) ?? 50) / 100;
  ctx.save();
  ctx.beginPath();
  ctx.rect(m, m, bw, bh);
  ctx.clip();
  ctx.filter = d.filter || 'none';
  ctx.drawImage(image, m + (bw - scale * image.naturalWidth) * px, m + (bh - scale * image.naturalHeight) * py, scale * image.naturalWidth, scale * image.naturalHeight);
  ctx.restore();
  let hasCode = d.link && validLink(d.link) && d.align !== 'NFC only';
  if (!back && (d.caption || d.artist || hasCode)) {
    let y = pol ? h * .86 : h * .855;
    if (!pol) {
      let grad = ctx.createLinearGradient(0, h * .70, 0, h);
      grad.addColorStop(0, 'transparent');
      grad.addColorStop(1, '#000b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, h * .7, w, h * .3);
    }
    let tw = w * (hasCode ? .58 : .82),
      left = w * (pol ? .06 : .1);
    ctx.fillStyle = d.color || (pol ? '#111' : '#fff');
    ctx.textBaseline = 'middle';
    fit(ctx, d.caption, tw, w * .08, d.font || 'Arial', 'bold');
    ctx.fillText(d.caption, left, y - (d.artist ? w * .04 : 0));
    fit(ctx, d.artist, tw, w * .055, d.font || 'Arial');
    ctx.fillText(d.artist, left, y + (d.caption ? w * .045 : 0));
    if (hasCode) {
      let qr = QrCode.encodeSegments(QrSegment.makeSegments(d.link), Ecc.MEDIUM);
      let n = qr.size,
        step = Math.floor(w * .21 / (n + 8)),
        size = (n + 8) * step,
        left = Math.round(w * .94 - size),
        top = Math.round(y - size / 2);
      ctx.fillStyle = '#fff';
      ctx.fillRect(left, top, size, size);
      ctx.fillStyle = '#000';
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (qr.getModule(i, j)) ctx.fillRect(left + (i + 4) * step, top + (j + 4) * step, step, step);
    }
  }
  }
  let a = document.createElement('a');
  a.download = d.sku + '-' + (back ? 'back' : 'front') + '.png';
  a.href = canvas.toDataURL();
  a.click();
}
