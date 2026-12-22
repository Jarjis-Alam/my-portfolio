// High-detail full-body 16-bit SNES RPG hero sprite for Jarjis
// Proportions & clean dark-outlined standing pose inspired by classic 16-bit RPG character art
// Matching Jarjis's signature look: wavy black hair, mustache & trimmed beard, warm brown skin,
// open teal/navy/cream plaid flannel with rolled sleeves, crisp white tee, silver watch,
// dark navy jeans, and lace-up brown boots.
//
// Logical grid: ~32px wide x 60px tall, anchored at bottom-center (cx=0, feetY=0).

function r(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function drawHeroJarjis(ctx, cx, feetY, dir = "down", frame = 0, tick = 0, waving = false) {
  const isWalking = frame > 0;
  const step = frame === 1 ? -1 : frame === 3 ? 1 : 0;
  const breath = isWalking ? (frame % 2 === 1 ? -1 : 0) : Math.sin(tick * 2.4) > 0.65 ? -1 : 0;
  const blink = !isWalking && Math.sin(tick * 0.9) > 0.965;

  const O = "#111622";       // Deep crisp pixel outline
  const SKIN = "#C87E4E";    // Warm brown skin
  const SKIN_HI = "#DC9668"; // Soft cheek/forehead highlight
  const SKIN_SH = "#9A5630"; // Jaw/neck shadow
  const HAIR = "#181620";    // Wavy black hair
  const HAIR_M = "#2B2838";  // Hair mid-tone
  const HAIR_HI = "#444057"; // Hair sheen highlight
  const PL_D = "#1D4A62";    // Dark teal-navy plaid
  const PL_M = "#33758F";    // Mid teal plaid
  const PL_L = "#8CC2CA";    // Light aqua plaid
  const PL_C = "#EFE4CC";    // Cream plaid check & cuff
  const TEE = "#F6F7FA";     // Crisp white crew-neck tee
  const TEE_SH = "#CFD6E2";  // Tee shadow fold
  const JEAN = "#223052";    // Dark navy jeans
  const JEAN_HI = "#324773"; // Denim highlight
  const JEAN_SH = "#162038"; // Denim crease shadow
  const BOOT = "#3F2920";    // Dark brown boots
  const BOOT_HI = "#624234"; // Boot toe highlight
  const SOLE = "#1D161A";    // Boot sole
  const WATCH = "#DCE3EC";   // Silver watch band/face

  ctx.save();
  ctx.translate(Math.round(cx), Math.round(feetY));

  const leftLegOff = isWalking ? (step < 0 ? -2 : step > 0 ? 1 : 0) : 0;
  const rightLegOff = isWalking ? (step > 0 ? -2 : step < 0 ? 1 : 0) : 0;

  // ========== LEGS & BOOTS ==========
  if (dir === "left" || dir === "right") {
    const f = dir === "right" ? 1 : -1;
    const stride = step * 2;
    // Back leg
    r(ctx, -3 - stride * f, -19, 6, 14, O);
    r(ctx, -2 - stride * f, -18, 4, 12, JEAN_SH);
    r(ctx, -3 - stride * f, -6, 8, 6, O);
    r(ctx, -2 - stride * f, -5, 6, 3, BOOT);
    r(ctx, -2 - stride * f, -2, 6, 1, SOLE);
    // Front leg
    r(ctx, -3 + stride * f, -19, 6, 14, O);
    r(ctx, -2 + stride * f, -18, 4, 12, JEAN);
    r(ctx, -1 + stride * f, -17, 2, 6, JEAN_HI);
    r(ctx, -3 + stride * f, -6, 8 + (f > 0 ? 1 : 0), 6, O);
    r(ctx, -2 + stride * f + (f < 0 ? -1 : 0), -5, 7, 3, BOOT);
    r(ctx, -1 + stride * f + (f > 0 ? 2 : -1), -4, 3, 1, BOOT_HI);
    r(ctx, -2 + stride * f + (f < 0 ? -1 : 0), -2, 7, 1, SOLE);
  } else {
    // Left leg (viewer's left)
    r(ctx, -7, -20 + leftLegOff, 6, 15, O);
    r(ctx, -6, -19 + leftLegOff, 4, 13, JEAN);
    r(ctx, -5, -18 + leftLegOff, 2, 10, JEAN_HI);
    r(ctx, -3, -18 + leftLegOff, 1, 12, JEAN_SH);
    // Right leg (viewer's right)
    r(ctx, 1, -20 + rightLegOff, 6, 15, O);
    r(ctx, 2, -19 + rightLegOff, 4, 13, JEAN);
    r(ctx, 3, -18 + rightLegOff, 2, 10, JEAN_HI);
    r(ctx, 2, -18 + rightLegOff, 1, 12, JEAN_SH);
    // Beltline waist
    r(ctx, -7, -20 + Math.min(leftLegOff, rightLegOff) * 0, 14, 2, O);
    r(ctx, -6, -19, 12, 1, JEAN_SH);

    // Left boot
    r(ctx, -8, -6 + leftLegOff, 7, 6, O);
    r(ctx, -7, -5 + leftLegOff, 5, 3, BOOT);
    r(ctx, -6, -4 + leftLegOff, 3, 1, BOOT_HI);
    r(ctx, -7, -2 + leftLegOff, 5, 1, SOLE);
    // Right boot
    r(ctx, 1, -6 + rightLegOff, 7, 6, O);
    r(ctx, 2, -5 + rightLegOff, 5, 3, BOOT);
    r(ctx, 3, -4 + rightLegOff, 3, 1, BOOT_HI);
    r(ctx, 2, -2 + rightLegOff, 5, 1, SOLE);
  }

  // ========== TORSO & PLAID FLANNEL ==========
  const ty = -37 + breath;

  if (dir === "left" || dir === "right") {
    const f = dir === "right" ? 1 : -1;
    // Side torso profile
    r(ctx, -6, ty, 12, 18, O);
    r(ctx, -5, ty + 1, 10, 16, PL_M);
    // Plaid checks on side
    r(ctx, -4, ty + 2, 3, 3, PL_D);
    r(ctx, 0, ty + 4, 3, 2, PL_L);
    r(ctx, -3, ty + 8, 3, 3, PL_C);
    r(ctx, 1, ty + 11, 3, 3, PL_D);
    r(ctx, -4, ty + 13, 3, 2, PL_L);
    // Glimpse of white tee at front chest
    const teeX = f > 0 ? 3 : -5;
    r(ctx, teeX, ty + 1, 2, 15, TEE);
    // Swinging side arm with rolled cuff
    const armShift = step * 2 * f;
    r(ctx, -3 + armShift, ty + 2, 6, 14, O);
    r(ctx, -2 + armShift, ty + 3, 4, 6, PL_D);
    r(ctx, -2 + armShift, ty + 6, 4, 2, PL_L);
    r(ctx, -2 + armShift, ty + 9, 4, 2, PL_C); // rolled cuff
    r(ctx, -2 + armShift, ty + 11, 4, 4, SKIN);
    if (f > 0) r(ctx, -2 + armShift, ty + 12, 4, 1, WATCH);
  } else {
    // Full front torso outline
    r(ctx, -8, ty, 16, 18, O);
    // Inner crisp white crew-neck tee
    r(ctx, -3, ty + 1, 6, 16, TEE);
    r(ctx, -3, ty + 1, 6, 1, TEE_SH);
    r(ctx, -3, ty + 15, 6, 2, TEE_SH);
    // Soft vertical tee fold shading
    r(ctx, -1, ty + 6, 1, 8, "#E4E8F0");

    // Left open flannel panel
    r(ctx, -7, ty + 1, 4, 16, PL_M);
    r(ctx, -7, ty + 1, 2, 3, PL_D);
    r(ctx, -5, ty + 3, 2, 2, PL_L);
    r(ctx, -7, ty + 6, 3, 2, PL_C);
    r(ctx, -5, ty + 8, 2, 3, PL_D);
    r(ctx, -7, ty + 11, 2, 2, PL_L);
    r(ctx, -6, ty + 14, 3, 2, PL_D);

    // Right open flannel panel
    r(ctx, 3, ty + 1, 4, 16, PL_M);
    r(ctx, 5, ty + 1, 2, 3, PL_D);
    r(ctx, 3, ty + 3, 2, 2, PL_C);
    r(ctx, 4, ty + 6, 3, 2, PL_L);
    r(ctx, 3, ty + 8, 2, 3, PL_D);
    r(ctx, 5, ty + 11, 2, 2, PL_C);
    r(ctx, 3, ty + 14, 3, 2, PL_D);

    // Collar edges
    r(ctx, -5, ty - 1, 3, 2, O);
    r(ctx, -4, ty, 2, 2, PL_L);
    r(ctx, 2, ty - 1, 3, 2, O);
    r(ctx, 2, ty, 2, 2, PL_L);
    // Neck skin
    r(ctx, -2, ty - 2, 4, 4, O);
    r(ctx, -1, ty - 1, 2, 3, SKIN);
    r(ctx, -1, ty - 1, 2, 1, SKIN_SH);

    // Left arm (viewer's left) — relaxed standing arm with rolled cuff
    const lArmY = ty + 1 + (step > 0 ? -1 : 0);
    r(ctx, -12, lArmY, 5, 16, O);
    r(ctx, -11, lArmY + 1, 3, 7, PL_M);
    r(ctx, -11, lArmY + 2, 2, 2, PL_D);
    r(ctx, -10, lArmY + 5, 2, 2, PL_L);
    r(ctx, -11, lArmY + 8, 3, 2, PL_C); // rolled cuff
    r(ctx, -11, lArmY + 10, 3, 5, SKIN);
    r(ctx, -11, lArmY + 10, 1, 4, SKIN_HI);

    // Right arm (viewer's right) — raised friendly wave OR relaxed arm with silver watch
    if (waving) {
      const sway = Math.sin(tick * 13) > 0 ? 1 : -1;
      // Shoulder & raised upper arm
      r(ctx, 7, ty, 5, 6, O);
      r(ctx, 8, ty + 1, 3, 4, PL_M);
      r(ctx, 8, ty + 1, 2, 2, PL_D);
      // Forearm raised upward + waving hand
      r(ctx, 9 + sway, ty - 10, 5, 11, O);
      r(ctx, 10 + sway, ty - 2, 3, 2, PL_C); // rolled cuff
      r(ctx, 10 + sway, ty - 9, 3, 7, SKIN);
      r(ctx, 10 + sway, ty - 3, 3, 1, WATCH); // silver watch
      r(ctx, 11 + sway, ty - 9, 1, 5, SKIN_HI);
    } else {
      const rArmY = ty + 1 + (step < 0 ? -1 : 0);
      r(ctx, 7, rArmY, 5, 16, O);
      r(ctx, 8, rArmY + 1, 3, 7, PL_M);
      r(ctx, 9, rArmY + 2, 2, 2, PL_D);
      r(ctx, 8, rArmY + 5, 2, 2, PL_C);
      r(ctx, 8, rArmY + 8, 3, 2, PL_C); // rolled cuff
      r(ctx, 8, rArmY + 10, 3, 5, SKIN);
      r(ctx, 8, rArmY + 12, 3, 1, WATCH); // silver wristwatch
    }
  }

  // ========== HEAD & VOLUMINOUS WAVY BLACK HAIR ==========
  const hy = -54 + breath;

  if (dir === "left" || dir === "right") {
    const f = dir === "right" ? 1 : -1;
    // Head base
    r(ctx, -7, hy + 1, 14, 15, O);
    r(ctx, -6, hy + 2, 12, 13, SKIN);
    r(ctx, -6, hy + 12, 12, 3, SKIN_SH);
    // Hair volume swept up at front & back
    r(ctx, -8, hy - 3, 16, 7, O);
    r(ctx, -7, hy - 2, 14, 5, HAIR);
    r(ctx, -5, hy - 4, 10, 3, HAIR);
    r(ctx, -4, hy - 3, 5, 1, HAIR_HI);
    if (f > 0) {
      r(ctx, -7, hy + 2, 6, 11, HAIR);
      r(ctx, -6, hy + 4, 3, 3, HAIR_M);
      // Eye + brow + side beard
      r(ctx, 2, hy + 6, 3, 1, HAIR);
      if (blink) r(ctx, 2, hy + 9, 3, 1, O);
      else {
        r(ctx, 2, hy + 8, 3, 3, O);
        r(ctx, 3, hy + 8, 1, 1, "#FFFFFF");
      }
      r(ctx, 1, hy + 12, 5, 3, HAIR);
    } else {
      r(ctx, 1, hy + 2, 6, 11, HAIR);
      r(ctx, 3, hy + 4, 3, 3, HAIR_M);
      r(ctx, -5, hy + 6, 3, 1, HAIR);
      if (blink) r(ctx, -5, hy + 9, 3, 1, O);
      else {
        r(ctx, -5, hy + 8, 3, 3, O);
        r(ctx, -4, hy + 8, 1, 1, "#FFFFFF");
      }
      r(ctx, -6, hy + 12, 5, 3, HAIR);
    }
  } else {
    // Ears
    r(ctx, -8, hy + 7, 2, 4, O);
    r(ctx, -7, hy + 8, 1, 2, SKIN);
    r(ctx, 6, hy + 7, 2, 4, O);
    r(ctx, 6, hy + 8, 1, 2, SKIN);

    // Face outline & warm brown skin fill
    r(ctx, -7, hy + 1, 14, 15, O);
    r(ctx, -6, hy + 2, 12, 13, SKIN);
    // Soft forehead & cheek highlights
    r(ctx, -4, hy + 4, 8, 2, SKIN_HI);
    r(ctx, -5, hy + 9, 2, 2, SKIN_HI);
    r(ctx, 3, hy + 9, 2, 2, SKIN_HI);
    // Jaw shadow
    r(ctx, -6, hy + 13, 12, 2, SKIN_SH);

    // Voluminous wavy black hair swept slightly up
    r(ctx, -8, hy - 2, 16, 6, O);
    r(ctx, -7, hy - 1, 14, 4, HAIR);
    r(ctx, -6, hy - 4, 11, 4, HAIR);
    r(ctx, -4, hy - 5, 7, 2, HAIR);
    // Side locks framing temples
    r(ctx, -8, hy + 2, 3, 5, HAIR);
    r(ctx, 5, hy + 2, 3, 5, HAIR);
    // Hair wave sheen highlights
    r(ctx, -4, hy - 3, 4, 1, HAIR_HI);
    r(ctx, 1, hy - 2, 3, 1, HAIR_HI);
    r(ctx, -6, hy, 2, 1, HAIR_M);
    r(ctx, 4, hy, 2, 1, HAIR_M);

    // Expressive dark eyebrows
    r(ctx, -5, hy + 5, 3, 1, HAIR);
    r(ctx, 2, hy + 5, 3, 1, HAIR);

    // Friendly eyes with bright crisp glint (or blink)
    if (blink) {
      r(ctx, -5, hy + 8, 3, 1, O);
      r(ctx, 2, hy + 8, 3, 1, O);
    } else {
      r(ctx, -5, hy + 7, 3, 3, O);
      r(ctx, -4, hy + 7, 1, 1, "#FFFFFF");
      r(ctx, -3, hy + 9, 1, 1, "#3B2820");
      r(ctx, 2, hy + 7, 3, 3, O);
      r(ctx, 3, hy + 7, 1, 1, "#FFFFFF");
      r(ctx, 4, hy + 9, 1, 1, "#3B2820");
    }

    // Subtle nose bridge shadow
    r(ctx, 0, hy + 9, 1, 2, SKIN_SH);

    // Mustache & trimmed beard/goatee framing jaw
    r(ctx, -3, hy + 11, 6, 1, HAIR);
    r(ctx, -5, hy + 12, 1, 2, HAIR);
    r(ctx, 4, hy + 12, 1, 2, HAIR);
    r(ctx, -4, hy + 13, 8, 2, HAIR);
    r(ctx, -2, hy + 12, 4, 1, "#B86E4E"); // warm subtle smile
  }

  ctx.restore();
}
