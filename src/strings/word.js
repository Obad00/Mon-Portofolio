// Draws a word as large as the canvas allows, to be read as strings.
export const word =
  (text, { align = 'center', margin = 0.04 } = {}) =>
  (context, width, height) => {
    context.font = '900 100px Figtree, system-ui, sans-serif'
    const textWidth = context.measureText(text).width
    const capHeight = context.measureText('H').actualBoundingBoxAscent || 70
    const scaleX = Math.min((width * (1 - 2 * margin)) / textWidth, ((height * 0.98) / capHeight) * 1.25)
    const scaleY = Math.min((height * 0.98) / capHeight, scaleX * 1.7)
    context.translate(align === 'left' ? width * margin : (width - textWidth * scaleX) / 2, (height + capHeight * scaleY) / 2)
    context.scale(scaleX, scaleY)
    context.fillText(text, 0, 0)
  }
