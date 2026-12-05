import { describe, expect, it } from 'vitest';
function luminance(hex: string) {
  const channels = hex
    .match(/[a-f\d]{2}/gi)!
    .map((c) => parseInt(c, 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}
function contrast(a: string, b: string) {
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (values[0] + 0.05) / (values[1] + 0.05);
}
describe('Contraste dos pares do design system', () => {
  for (const [foreground, background] of [
    ['#0f172a', '#f8fafc'],
    ['#526176', '#ffffff'],
    ['#64748b', '#f8fafc'],
    ['#ffffff', '#2563eb'],
    ['#991b1b', '#fef2f2'],
    ['#166534', '#f0fdf4'],
    ['#93c5fd', '#0f172a'],
  ]) {
    it(`${foreground} sobre ${background} atende 4.5:1 para texto normal`, () => {
      expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5);
    });
  }
  it('borda de input e foco têm contraste não textual >= 3:1', () => {
    expect(contrast('#8290a3', '#ffffff')).toBeGreaterThanOrEqual(3);
    expect(contrast('#2563eb', '#ffffff')).toBeGreaterThanOrEqual(3);
  });
});
