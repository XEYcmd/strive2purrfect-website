/** 生成响应式 WebP srcset：base 为 1280w 文件，另有 640 / 768 / 1024 变体。 */
export const webpSrcset = (base: string): string => {
  const stem = base.replace(/\.webp$/i, '');
  return [640, 768, 1024]
    .map((width) => `${stem}-${width}.webp ${width}w`)
    .concat(`${base} 1280w`)
    .join(', ');
};
