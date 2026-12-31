import { expect, type Locator } from '@playwright/test';

function luminance(color: string) {
  const [red, green, blue] = color.match(/[\d.]+/g)!.slice(0, 3).map(channel => {
    const value = Number(channel) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

export function contrastRatio(first: string, second: string) {
  const a = luminance(first);
  const b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export async function expectPressedToolbarContrast(button: Locator) {
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await expect(async () => {
    const { surface, fill, label } = await button.evaluate(element => {
      const style = getComputedStyle(element);
      return {
        surface: getComputedStyle(element.closest('[role="group"]')!).backgroundColor,
        fill: style.backgroundColor,
        label: style.color,
      };
    });
    expect(contrastRatio(surface, fill)).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(fill, label)).toBeGreaterThanOrEqual(4.5);
  }).toPass({ timeout: 3000 });
}
