import { SantaWish } from '../data/wishMatcher';

export type PhotoboothFrameTheme = 'classic-sleigh' | 'north-pole-stamp' | 'starlight-gold';

/**
 * Draws an illustrated Santa Claus vector character on the right side of the canvas
 * so the user's photo remains clearly visible beside Santa.
 */
export function drawSantaOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  theme: PhotoboothFrameTheme,
  wish: SantaWish | null
) {
  ctx.save();

  // 1. Subtle Festive Frame Border
  const borderColor =
    theme === 'starlight-gold'
      ? '#F5B942'
      : theme === 'north-pole-stamp'
      ? '#60A5FA'
      : '#D94848';

  ctx.strokeStyle = borderColor;
  ctx.lineWidth = Math.max(10, width * 0.016);
  ctx.strokeRect(
    ctx.lineWidth / 2,
    ctx.lineWidth / 2,
    width - ctx.lineWidth,
    height - ctx.lineWidth
  );

  // Inner hairline trim
  ctx.strokeStyle = 'rgba(255, 240, 195, 0.55)';
  ctx.lineWidth = 2;
  const inset = Math.max(18, width * 0.028);
  ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);

  // 2. Soft Snowflakes in Upper Corners
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  const flakes = [
    [0.08, 0.1, 4],
    [0.14, 0.18, 3],
    [0.21, 0.08, 3.5],
    [0.52, 0.11, 3],
    [0.88, 0.14, 4],
    [0.92, 0.24, 2.8],
  ];
  flakes.forEach(([fx, fy, fr]) => {
    ctx.beginPath();
    ctx.arc(width * fx, height * fy, (fr * width) / 800, 0, Math.PI * 2);
    ctx.fill();
  });

  // 3. Friendly Illustrated Santa Claus standing on right side
  const sx = width * 0.78;
  const sy = height * 0.64;
  const scale = width / 960;

  ctx.save();
  ctx.translate(sx, sy);
  ctx.scale(scale, scale);

  // Crimson velvet coat torso
  ctx.fillStyle = '#B92B32';
  ctx.beginPath();
  ctx.ellipse(0, 130, 128, 165, 0, 0, Math.PI * 2);
  ctx.fill();

  // White fur coat trim vertical & collar
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.roundRect(-16, 42, 32, 210, 12);
  ctx.fill();

  // Black leather belt & brass buckle
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(-118, 128, 236, 26);
  ctx.strokeStyle = '#F5B942';
  ctx.lineWidth = 6;
  ctx.strokeRect(-22, 124, 44, 34);

  // Waving left arm & mitten
  ctx.save();
  ctx.translate(-95, 58);
  ctx.rotate(-0.55);
  ctx.fillStyle = '#B92B32';
  ctx.beginPath();
  ctx.roundRect(-22, -75, 44, 88, 20);
  ctx.fill();
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.ellipse(0, -75, 26, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#166534';
  ctx.beginPath();
  ctx.ellipse(0, -96, 22, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Warm rosy face
  ctx.fillStyle = '#FCD5B5';
  ctx.beginPath();
  ctx.arc(0, -32, 58, 0, Math.PI * 2);
  ctx.fill();

  // Rosy cheeks
  ctx.fillStyle = 'rgba(239, 108, 108, 0.45)';
  ctx.beginPath();
  ctx.ellipse(-28, -22, 12, 8, 0, 0, Math.PI * 2);
  ctx.ellipse(28, -22, 12, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Twinkling eyes & warm glasses
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.arc(-18, -42, 4.5, 0, Math.PI * 2);
  ctx.arc(18, -42, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#F5B942';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(-18, -42, 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(18, -42, 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-6, -42);
  ctx.lineTo(6, -42);
  ctx.stroke();

  // Fluffy beard
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(-56, -24);
  ctx.quadraticCurveTo(-68, 52, 0, 74);
  ctx.quadraticCurveTo(68, 52, 56, -24);
  ctx.quadraticCurveTo(28, -2, 0, -4);
  ctx.quadraticCurveTo(-28, -2, -56, -24);
  ctx.fill();

  // Handlebar mustache
  ctx.beginPath();
  ctx.ellipse(-18, -14, 20, 9, -0.2, 0, Math.PI * 2);
  ctx.ellipse(18, -14, 20, 9, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Nose
  ctx.fillStyle = '#F4978E';
  ctx.beginPath();
  ctx.arc(0, -28, 8.5, 0, Math.PI * 2);
  ctx.fill();

  // Classic red Santa hat
  ctx.fillStyle = '#B92B32';
  ctx.beginPath();
  ctx.moveTo(-56, -68);
  ctx.quadraticCurveTo(0, -162, 74, -108);
  ctx.quadraticCurveTo(42, -74, 56, -68);
  ctx.closePath();
  ctx.fill();

  // White fur hat brim & pom-pom
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.roundRect(-62, -78, 124, 22, 11);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(76, -106, 15, 0, Math.PI * 2);
  ctx.fill();

  // Wrapped golden gift held in right hand
  ctx.fillStyle = '#15803D';
  ctx.fillRect(58, 72, 62, 54);
  ctx.fillStyle = '#F5B942';
  ctx.fillRect(83, 72, 12, 54);
  ctx.fillRect(58, 93, 62, 12);

  ctx.restore();

  // 4. Bottom Keepsake Banner Stamp
  const bannerH = Math.max(76, height * 0.145);
  const grad = ctx.createLinearGradient(0, height - bannerH - 20, 0, height);
  grad.addColorStop(0, 'rgba(8, 14, 28, 0)');
  grad.addColorStop(0.35, 'rgba(8, 14, 28, 0.88)');
  grad.addColorStop(1, 'rgba(8, 14, 28, 0.96)');
  ctx.fillStyle = grad;
  ctx.fillRect(inset, height - bannerH - 20, width - inset * 2, bannerH + 20 - inset);

  ctx.fillStyle = '#F5B942';
  ctx.font = `600 ${Math.round(14 * scale)}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText('NORTH STAR CONTROL · GIFT DELIVERY KEEPSAKE', inset + 20, height - bannerH + 18);

  ctx.fillStyle = '#F8FAFC';
  ctx.font = `600 ${Math.round(24 * scale)}px "Fraunces", Georgia, serif`;
  const titleText = wish
    ? `${wish.name} · ${wish.destination}`
    : 'Season’s Greetings with Santa Claus';
  ctx.fillText(titleText, inset + 20, height - bannerH + 50);

  if (wish) {
    ctx.fillStyle = '#CBD5E1';
    ctx.font = `400 ${Math.round(14 * scale)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(`Received Gift: ${wish.gift}`, inset + 20, height - bannerH + 74);
  }

  ctx.restore();
}
