// Render icons/icon.svg to the PNG sizes the web manifest and Android need (uses local Chrome).
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
const svg = fs.readFileSync('icons/icon.svg', 'utf8');
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new' });
const p = await b.newPage();
for (const [name, size] of [['icon-192', 192], ['icon-512', 512], ['icon-1024', 1024]]) {
  await p.setViewport({ width: size, height: size });
  await p.setContent(`<html><body style="margin:0;background:#12100e">${svg.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`);
  await p.screenshot({ path: `icons/${name}.png`, omitBackground: false });
}
await b.close(); console.log('icons done');
