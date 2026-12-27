// Handcrafted 16-bit SNES Pixel-Art Asset Library for THE PIXELVERSE
// Rich architectural detail, shingled roofs, timber framing, stained glass,
// corner quoins, stone foundations, multi-tier trees & ornate village fountain.

export const PALETTE = {
  outline: "#101928",
  navy: "#17243A",
  sky: "#69B7D8",
  skyLight: "#B9E4F2",
  waterDeep: "#29608A",
  waterMid: "#4795BD",
  grass: "#64A85C",
  grassLight: "#7DC268",
  grassDark: "#4B8648",
  forest: "#315C43",
  forestDark: "#1D3A2B",
  forestLight: "#4E8D5B",
  path: "#D8BA8A",
  pathLight: "#EBD3A9",
  pathDark: "#A98A5D",
  yellow: "#F5D16B",
  orange: "#E58B50",
  orangeDark: "#B45E32",
  orangeLight: "#F6AA6E",
  purple: "#8C72BC",
  purpleDark: "#533E7A",
  purpleLight: "#B9A3E0",
  cream: "#F5EACD",
  creamShade: "#D6C6A5",
  wood: "#7A4E38",
  woodLight: "#A66E4E",
  woodDark: "#472B1E",
  stone: "#8D99A8",
  stoneLight: "#BCC7D4",
  stoneDark: "#535E6E",
  brick: "#9E4F3D",
  brickDark: "#6E3126",
  brickLight: "#BA6955",
  skin: "#F0BE98",
  skinShade: "#D49872",
  hair: "#231E2E",
  jacket: "#3D6FB5",
  jacketDark: "#25497C",
  jacketLight: "#69A0DC",
  scarf: "#E58B50",
  pants: "#2C354D",
  boots: "#4E3022",
  red: "#D95757",
};

function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// Draw the player character (Jarjis) on a 16x20 pixel footprint centered at (cx, bottomY)
// Matches uploaded signature look: wavy black hair, mustache/beard, warm brown skin,
// open teal/navy/cream plaid flannel with rolled sleeves over white tee, silver watch & dark jeans.
export function drawPlayer(ctx, cx, bottomY, dir = "down", frame = 0, tick = 0, waving = false) {
  const x = Math.round(cx - 8);
  const y = Math.round(bottomY - 20);
  const isWalking = frame > 0;
  const step = frame === 1 ? -1 : frame === 3 ? 1 : 0;
  const bob = isWalking ? (frame % 2 === 1 ? -1 : 0) : Math.sin(tick * 2.8) > 0.65 ? -1 : 0;
  const blink = !isWalking && Math.sin(tick * 0.95) > 0.96;

  const skin = "#C87E4E";
  const skinShade = "#9E5A32";
  const hair = "#17151F";
  const hairHi = "#3A374C";
  const plaidDark = "#1E4B63";
  const plaidMid = "#3A7E99";
  const plaidLight = "#B8DCE0";
  const plaidCream = "#F2E6CF";
  const tee = "#F7F8FA";
  const teeShade = "#CED5E0";
  const jeans = "#263457";
  const jeansHi = "#384C78";
  const watch = "#D8DFE8";

  // Ground shadow
  ctx.fillStyle = "rgba(16, 25, 40, 0.34)";
  ctx.fillRect(x + 2, y + 18, 12, 3);

  // Dark navy jeans & sneakers
  const leftLegY = y + 15 + (step < 0 ? -1 : step > 0 ? 1 : 0);
  const rightLegY = y + 15 + (step > 0 ? -1 : step < 0 ? 1 : 0);
  if (dir === "left" || dir === "right") {
    const stride = step * 2;
    px(ctx, x + 6 - stride, y + 15, 3, 4, jeans);
    px(ctx, x + 6 - stride, y + 18, 3, 2, PALETTE.boots);
    px(ctx, x + 7 + stride, y + 15, 3, 4, jeansHi);
    px(ctx, x + 7 + stride, y + 18, 3, 2, PALETTE.boots);
  } else {
    px(ctx, x + 4, leftLegY, 3, 4, jeans);
    px(ctx, x + 5, leftLegY, 1, 3, jeansHi);
    px(ctx, x + 9, rightLegY, 3, 4, jeans);
    px(ctx, x + 10, rightLegY, 1, 3, jeansHi);
    px(ctx, x + 4, leftLegY + 3, 3, 2, PALETTE.boots);
    px(ctx, x + 9, rightLegY + 3, 3, 2, PALETTE.boots);
  }

  // Torso: open teal/navy/cream plaid flannel over crisp white tee
  const ty = y + 9 + bob;
  px(ctx, x + 3, ty, 10, 7, PALETTE.outline);
  px(ctx, x + 4, ty + 1, 8, 5, plaidMid);

  if (dir === "down") {
    // Open flannel sides with pixel plaid checks
    px(ctx, x + 4, ty + 1, 1, 2, plaidDark);
    px(ctx, x + 5, ty + 2, 1, 1, plaidCream);
    px(ctx, x + 4, ty + 4, 2, 1, plaidLight);
    px(ctx, x + 4, ty + 5, 1, 1, plaidDark);

    px(ctx, x + 10, ty + 1, 2, 1, plaidLight);
    px(ctx, x + 11, ty + 2, 1, 2, plaidDark);
    px(ctx, x + 10, ty + 3, 1, 1, plaidCream);
    px(ctx, x + 10, ty + 5, 2, 1, plaidDark);

    // Crisp white inner crew-neck tee
    px(ctx, x + 6, ty + 1, 4, 5, tee);
    px(ctx, x + 6, ty + 5, 4, 1, teeShade);
    // Warm skin neckline
    px(ctx, x + 7, ty, 2, 1, skin);
  } else if (dir === "left") {
    px(ctx, x + 4, ty + 1, 2, 5, tee);
    px(ctx, x + 6, ty + 1, 6, 5, plaidMid);
    px(ctx, x + 7, ty + 1, 2, 2, plaidLight);
    px(ctx, x + 9, ty + 3, 2, 2, plaidDark);
    px(ctx, x + 7, ty + 4, 2, 1, plaidCream);
  } else if (dir === "right") {
    px(ctx, x + 10, ty + 1, 2, 5, tee);
    px(ctx, x + 4, ty + 1, 6, 5, plaidMid);
    px(ctx, x + 5, ty + 2, 2, 2, plaidCream);
    px(ctx, x + 7, ty + 1, 2, 2, plaidDark);
    px(ctx, x + 6, ty + 4, 3, 1, plaidLight);
  } else {
    // Full back plaid flannel pattern
    px(ctx, x + 4, ty + 1, 8, 5, plaidMid);
    px(ctx, x + 5, ty + 1, 2, 2, plaidDark);
    px(ctx, x + 9, ty + 1, 2, 2, plaidLight);
    px(ctx, x + 7, ty + 2, 2, 2, plaidCream);
    px(ctx, x + 4, ty + 4, 3, 1, plaidLight);
    px(ctx, x + 9, ty + 4, 3, 2, plaidDark);
  }

  // Arms: rolled-up flannel sleeve cuffs + warm skin forearms + silver watch on left wrist
  const leftArmY = ty + 1 + (step > 0 ? -1 : 0);
  const rightArmY = ty + 1 + (step < 0 ? -1 : 0);
  // Left arm (screen right on front view carries silver watch)
  px(ctx, x + 2, leftArmY, 2, 2, plaidDark);
  px(ctx, x + 2, leftArmY + 2, 2, 1, plaidCream); // rolled cuff
  px(ctx, x + 2, leftArmY + 3, 2, 2, skin);

  if (waving && dir === "down") {
    // Friendly raised waving right arm (screen-right) with crisp pixel sway
    const waveShift = Math.sin(tick * 16) > 0 ? 1 : 0;
    px(ctx, x + 12, ty - 2, 2, 3, plaidDark);
    px(ctx, x + 12, ty - 3, 2, 1, plaidCream); // rolled cuff
    px(ctx, x + 12 + waveShift, ty - 6, 2, 3, skin);
  } else {
    px(ctx, x + 12, rightArmY, 2, 2, plaidDark);
    px(ctx, x + 12, rightArmY + 2, 2, 1, plaidCream); // rolled cuff
    px(ctx, x + 12, rightArmY + 3, 2, 2, skin);
    if (dir === "down" || dir === "right") {
      px(ctx, x + 12, rightArmY + 3, 2, 1, watch);
    }
  }

  // Head
  const hy = y + 1 + bob;
  px(ctx, x + 3, hy, 10, 9, PALETTE.outline);
  px(ctx, x + 4, hy + 1, 8, 7, skin);
  px(ctx, x + 4, hy + 6, 8, 2, skinShade);

  // Voluminous wavy black hair swept slightly up at front
  px(ctx, x + 3, hy, 10, 3, hair);
  px(ctx, x + 2, hy + 1, 2, 3, hair);
  px(ctx, x + 12, hy + 1, 2, 3, hair);
  px(ctx, x + 4, hy - 1, 8, 2, hair);
  px(ctx, x + 5, hy - 2, 4, 1, hair); // top wave crest
  px(ctx, x + 5, hy, 3, 1, hairHi);
  px(ctx, x + 8, hy - 1, 2, 1, hairHi);

  // Face: expressive eyebrows, eyes, mustache & trimmed beard
  if (dir === "down") {
    // Eyebrows
    px(ctx, x + 5, hy + 3, 2, 1, hair);
    px(ctx, x + 9, hy + 3, 2, 1, hair);
    if (blink) {
      px(ctx, x + 5, hy + 5, 2, 1, PALETTE.outline);
      px(ctx, x + 9, hy + 5, 2, 1, PALETTE.outline);
    } else {
      px(ctx, x + 5, hy + 4, 2, 2, PALETTE.outline);
      px(ctx, x + 9, hy + 4, 2, 2, PALETTE.outline);
      px(ctx, x + 5, hy + 4, 1, 1, "#FFFFFF");
      px(ctx, x + 9, hy + 4, 1, 1, "#FFFFFF");
    }
    // Mustache & trimmed beard/goatee
    px(ctx, x + 6, hy + 6, 4, 1, hair);
    px(ctx, x + 5, hy + 7, 6, 1, hair);
    px(ctx, x + 4, hy + 6, 1, 1, hair);
    px(ctx, x + 11, hy + 6, 1, 1, hair);
  } else if (dir === "left") {
    px(ctx, x + 4, hy + 3, 2, 1, hair);
    if (blink) px(ctx, x + 4, hy + 5, 2, 1, PALETTE.outline);
    else {
      px(ctx, x + 4, hy + 4, 2, 2, PALETTE.outline);
      px(ctx, x + 4, hy + 4, 1, 1, "#FFFFFF");
    }
    px(ctx, x + 4, hy + 6, 3, 2, hair); // side beard
    px(ctx, x + 9, hy + 1, 4, 6, hair);
  } else if (dir === "right") {
    px(ctx, x + 10, hy + 3, 2, 1, hair);
    if (blink) px(ctx, x + 10, hy + 5, 2, 1, PALETTE.outline);
    else {
      px(ctx, x + 10, hy + 4, 2, 2, PALETTE.outline);
      px(ctx, x + 11, hy + 4, 1, 1, "#FFFFFF");
    }
    px(ctx, x + 9, hy + 6, 3, 2, hair); // side beard
    px(ctx, x + 3, hy + 1, 4, 6, hair);
  } else {
    px(ctx, x + 4, hy + 1, 8, 7, hair);
    px(ctx, x + 5, hy + 2, 3, 1, hairHi);
    px(ctx, x + 8, hy + 4, 2, 1, hairHi);
  }
}

// Crisp bobbing 16-bit golden downward pointer arrow above the player character
// so visitors can instantly distinguish Jarjis from NPCs and the environment.
export function drawPlayerArrow(ctx, cx, bottomY, tick = 0) {
  const x = Math.round(cx);
  const y = Math.round(bottomY - 26 + Math.sin(tick * 5.2) * 1.4);
  // Dark outline diamond/triangle
  px(ctx, x - 4, y - 4, 8, 2, PALETTE.outline);
  px(ctx, x - 3, y - 2, 6, 1, PALETTE.outline);
  px(ctx, x - 2, y - 1, 4, 1, PALETTE.outline);
  px(ctx, x - 1, y, 2, 1, PALETTE.outline);
  // Golden yellow fill
  px(ctx, x - 3, y - 3, 6, 1, PALETTE.yellow);
  px(ctx, x - 2, y - 2, 4, 1, PALETTE.yellow);
  px(ctx, x - 1, y - 1, 2, 1, PALETTE.yellow);
  // Tiny bright highlight pixel
  px(ctx, x - 2, y - 3, 2, 1, "#FFF9D9");
}

// Handcrafted multi-tier oak / pine / fruit tree with textured bark, leaf clusters, breeze sway & winter snow caps
export function drawTree(ctx, x, y, variant = 0, tick = 0, snowMix = 0) {
  const sway = Math.round(Math.sin(tick * 1.35 + x * 0.04 + y * 0.02) * 0.85);
  // Soft rounded ground shadow
  ctx.fillStyle = "rgba(16, 25, 40, 0.28)";
  ctx.fillRect(x + 5, y + 26, 22, 5);
  ctx.fillRect(x + 3, y + 27, 26, 3);

  // Textured bark trunk with roots
  px(ctx, x + 11, y + 18, 10, 11, PALETTE.outline);
  px(ctx, x + 12, y + 19, 8, 9, PALETTE.wood);
  px(ctx, x + 12, y + 19, 2, 8, PALETTE.woodLight);
  px(ctx, x + 17, y + 19, 3, 9, PALETTE.woodDark);
  px(ctx, x + 14, y + 22, 1, 3, PALETTE.woodDark);
  // Root flares
  px(ctx, x + 10, y + 26, 3, 3, PALETTE.woodDark);
  px(ctx, x + 19, y + 26, 3, 3, PALETTE.woodDark);

  const dark = variant === 1 ? "#204032" : variant === 2 ? "#2B4631" : PALETTE.forestDark;
  const mid = variant === 1 ? "#336B4B" : variant === 2 ? "#497A42" : PALETTE.forest;
  const top = variant === 1 ? "#529B5F" : variant === 2 ? "#6EA854" : PALETTE.forestLight;
  const hi = variant === 1 ? "#80C872" : variant === 2 ? "#A2D46E" : "#88CC6E";

  // Lower scalloped canopy (subtle breeze sway)
  const cx = x + sway;
  px(ctx, cx + 2, y + 11, 28, 11, PALETTE.outline);
  px(ctx, cx + 3, y + 12, 26, 9, dark);
  px(ctx, cx + 4, y + 10, 24, 9, mid);
  // Mid canopy puffs
  px(ctx, cx + 5, y + 4, 22, 12, PALETTE.outline);
  px(ctx, cx + 6, y + 5, 20, 10, mid);
  px(ctx, cx + 8, y + 1, 16, 9, PALETTE.outline);
  px(ctx, cx + 9, y + 2, 14, 7, top);

  // Leaf cluster highlights & dark depth pockets
  px(ctx, cx + 10, y + 3, 7, 3, hi);
  px(ctx, cx + 11, y + 2, 4, 2, "#C4EA8C");
  px(ctx, cx + 6, y + 8, 6, 3, top);
  px(ctx, cx + 7, y + 7, 3, 2, hi);
  px(ctx, cx + 18, y + 9, 6, 3, top);
  px(ctx, cx + 13, y + 13, 5, 2, dark);
  px(ctx, cx + 5, y + 15, 4, 2, dark);
  px(ctx, cx + 22, y + 15, 4, 2, dark);

  if (variant === 2) {
    // Ripe orchard fruit accents
    px(ctx, cx + 10, y + 11, 2, 2, PALETTE.orange);
    px(ctx, cx + 10, y + 11, 1, 1, "#FFF2B2");
    px(ctx, cx + 20, y + 7, 2, 2, PALETTE.yellow);
    px(ctx, cx + 16, y + 14, 2, 2, "#E56B55");
  }

  // Crisp winter snow caps draped across the swaying tree canopy
  if (snowMix > 0.02) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, snowMix);
    px(ctx, cx + 9, y + 1, 14, 4, "#FFFFFF");
    px(ctx, cx + 10, y + 4, 12, 2, "#D8E8F7");
    px(ctx, cx + 6, y + 5, 6, 3, "#FFFFFF");
    px(ctx, cx + 18, y + 6, 6, 3, "#EBF4FC");
    px(ctx, cx + 4, y + 10, 6, 2, "#FFFFFF");
    px(ctx, cx + 20, y + 11, 6, 2, "#D8E8F7");
    px(ctx, cx + 12, y + 10, 5, 2, "#FFFFFF");
    ctx.restore();
  }
}

export function drawBush(ctx, x, y, snowMix = 0) {
  ctx.fillStyle = "rgba(16, 25, 40, 0.24)";
  ctx.fillRect(x + 2, y + 11, 12, 3);
  px(ctx, x + 1, y + 5, 14, 8, PALETTE.outline);
  px(ctx, x + 2, y + 6, 12, 6, PALETTE.forestDark);
  px(ctx, x + 3, y + 5, 10, 6, PALETTE.forest);
  px(ctx, x + 4, y + 4, 8, 4, PALETTE.forestLight);
  px(ctx, x + 5, y + 5, 3, 2, "#88CC6E");
  // Tiny blossom dots
  px(ctx, x + 10, y + 8, 2, 2, PALETTE.yellow);
  px(ctx, x + 4, y + 9, 2, 1, "#F29D8E");

  if (snowMix > 0.02) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, snowMix);
    px(ctx, x + 3, y + 4, 10, 3, "#FFFFFF");
    px(ctx, x + 2, y + 6, 4, 2, "#EBF4FC");
    px(ctx, x + 9, y + 6, 4, 2, "#D8E8F7");
    ctx.restore();
  }
}

// Ornate wrought-iron village street lamp
export function drawLantern(ctx, x, y, tick) {
  const glow = Math.sin(tick * 3.4 + x * 0.1) > 0 ? 1 : 0;
  ctx.fillStyle = "rgba(16, 25, 40, 0.28)";
  ctx.fillRect(x + 4, y + 14, 8, 2);
  // Stone base plinth
  px(ctx, x + 5, y + 12, 6, 3, PALETTE.outline);
  px(ctx, x + 6, y + 13, 4, 1, PALETTE.stoneLight);
  // Iron post
  px(ctx, x + 7, y + 6, 2, 7, PALETTE.navy);
  px(ctx, x + 6, y + 7, 4, 1, PALETTE.stoneDark);
  // Lamp housing
  px(ctx, x + 4, y + 1, 8, 6, PALETTE.outline);
  px(ctx, x + 5, y + 2, 6, 4, glow ? PALETTE.yellow : PALETTE.orangeLight);
  px(ctx, x + 6, y + 2, 4, 3, "#FFF8D8");
  // Pointed iron cap & finial
  px(ctx, x + 3, y + 1, 10, 1, PALETTE.navy);
  px(ctx, x + 5, y, 6, 1, PALETTE.outline);
  px(ctx, x + 7, y - 1, 2, 1, PALETTE.yellow);
}

// Ornate tiered stone village fountain with shimmering water curtain
export function drawFountain(ctx, x, y, tick) {
  const frame = Math.floor(tick * 4) % 4;
  ctx.fillStyle = "rgba(16, 25, 40, 0.3)";
  ctx.fillRect(x + 2, y + 24, 44, 7);

  // Octagonal carved stone basin
  px(ctx, x + 3, y + 8, 42, 20, PALETTE.outline);
  px(ctx, x + 5, y + 9, 38, 18, PALETTE.stone);
  px(ctx, x + 5, y + 9, 38, 4, PALETTE.stoneLight);
  px(ctx, x + 5, y + 23, 38, 4, PALETTE.stoneDark);
  // Vertical stone rim ribs
  px(ctx, x + 12, y + 23, 2, 4, PALETTE.outline);
  px(ctx, x + 23, y + 23, 2, 4, PALETTE.outline);
  px(ctx, x + 34, y + 23, 2, 4, PALETTE.outline);

  // Deep shimmering basin water
  px(ctx, x + 8, y + 12, 32, 11, PALETTE.waterDeep);
  px(ctx, x + 10, y + 13, 28, 9, PALETTE.waterMid);
  const rOff = frame * 2;
  px(ctx, x + 11 + rOff, y + 16, 6, 1, PALETTE.skyLight);
  px(ctx, x + 31 - rOff, y + 19, 6, 1, PALETTE.skyLight);
  px(ctx, x + 18, y + 15 + (frame % 2), 12, 1, PALETTE.sky);

  // Center carved pedestal & upper bowl
  px(ctx, x + 19, y + 5, 10, 12, PALETTE.outline);
  px(ctx, x + 20, y + 6, 8, 10, PALETTE.stoneLight);
  px(ctx, x + 25, y + 6, 3, 10, PALETTE.stoneDark);
  px(ctx, x + 16, y + 6, 16, 4, PALETTE.outline);
  px(ctx, x + 17, y + 7, 14, 2, PALETTE.stoneLight);

  // Animated water jet & falling droplets
  px(ctx, x + 22, y - 1, 4, 8, PALETTE.skyLight);
  px(ctx, x + 23, y - 1, 2, 6, "#FFFFFF");
  px(ctx, x + 17, y + 3 + (frame % 3), 2, 3, PALETTE.skyLight);
  px(ctx, x + 29, y + 3 + ((frame + 1) % 3), 2, 3, PALETTE.skyLight);
  px(ctx, x + 15, y + 9 + (frame % 2), 2, 4, PALETTE.sky);
  px(ctx, x + 31, y + 9 + ((frame + 2) % 2), 2, 4, PALETTE.sky);
}

// Draw all 5 distinct revamped architectural buildings
export function drawBuilding(ctx, loc, tileSize, tick, isHovered, isVisited, snowMix = 0, timeId = "day") {
  const x = loc.x * tileSize;
  const y = loc.y * tileSize;
  const w = loc.w * tileSize;
  const h = loc.h * tileSize;

  // Grounded drop shadow
  ctx.fillStyle = "rgba(16, 25, 40, 0.32)";
  ctx.fillRect(x + 4, y + h - 3, w - 2, 8);

  if (loc.id === "hometown") drawHometownCottage(ctx, x, y, w, h, tick, timeId);
  else if (loc.id === "forge") drawCreativeForge(ctx, x, y, w, h, tick, timeId);
  else if (loc.id === "guild") drawGuildHall(ctx, x, y, w, h, tick);
  else if (loc.id === "inventory") drawInventoryRoom(ctx, x, y, w, h, tick);
  else if (loc.id === "questboard") drawQuestBoard(ctx, x, y, w, h, tick);

  // Crisp pixel snowdrifts & hanging icicles along eaves during SNOW mode
  if (snowMix > 0.02) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, snowMix);
    const drawIcicles = (ix, iy, span) => {
      for (let ox = 4; ox < span - 4; ox += 9) {
        const len = 3 + ((ox * 3) % 3);
        px(ctx, ix + ox, iy, 2, len, "#CFE9FA");
        px(ctx, ix + ox, iy + len, 1, 1, "#FFFFFF");
      }
    };
    if (loc.id === "hometown") {
      px(ctx, x + 22, y + 4, w - 44, 5, "#FFFFFF");
      px(ctx, x + 12, y + 12, w - 24, 4, "#EBF4FC");
      px(ctx, x + 2, y + 30, w - 4, 4, "#FFFFFF");
      px(ctx, x + 4, y + 33, w - 8, 2, "#D2E4F5");
      px(ctx, x + w - 23, y - 1, 14, 3, "#FFFFFF");
      drawIcicles(x + 2, y + 35, w - 4);
    } else if (loc.id === "forge") {
      px(ctx, x + 1, y + 11, w - 2, 6, "#FFFFFF");
      px(ctx, x + 2, y + 16, w - 4, 3, "#D2E4F5");
      px(ctx, x + 4, y + 27, w - 8, 3, "#FFFFFF");
      px(ctx, x + 10, y - 8, 16, 3, "#FFFFFF");
      drawIcicles(x + 2, y + 30, w - 4);
    } else if (loc.id === "guild") {
      px(ctx, x + 18, y + 3, w - 36, 5, "#FFFFFF");
      px(ctx, x + 8, y + 13, w - 16, 4, "#EBF4FC");
      px(ctx, x + 2, y + 28, w - 4, 4, "#FFFFFF");
      px(ctx, x + 4, y + 31, w - 8, 2, "#D2E4F5");
      drawIcicles(x + 2, y + 33, w - 4);
    } else if (loc.id === "inventory") {
      px(ctx, x + 16, y + 2, w - 32, 5, "#FFFFFF");
      px(ctx, x + 10, y + 6, w - 20, 4, "#EBF4FC");
      px(ctx, x + 3, y + 27, w - 6, 4, "#FFFFFF");
      drawIcicles(x + 4, y + 31, w - 8);
    } else if (loc.id === "questboard") {
      px(ctx, x - 1, y, w + 2, 4, "#FFFFFF");
      px(ctx, x + 1, y + 3, w - 2, 2, "#D2E4F5");
      drawIcicles(x, y + 5, w);
    }
    ctx.restore();
  }

  // Subtle hover feedback goes on the nameplate sign below instead of a box around the building

  // Distinct pixel nameplate sign below each building
  const signLabels = {
    hometown: "ABOUT",
    forge: "PROJECTS",
    guild: "EXPERIENCE",
    inventory: "SKILLS",
    questboard: "CONTACT",
  };
  const label = signLabels[loc.id];
  if (label) {
    ctx.font = 'bold 5px "Press Start 2P", monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const sw = Math.max(30, label.length * 5.2 + 8);
    const sx = Math.round(x + w / 2 - sw / 2);
    const sy = Math.round(y + h - 4);
    px(ctx, sx, sy, sw, 9, isHovered ? PALETTE.yellow : PALETTE.outline);
    px(ctx, sx + 1, sy + 1, sw - 2, 7, isVisited ? "#315C43" : PALETTE.navy);
    ctx.fillStyle = isHovered ? "#FFF6D1" : isVisited ? "#BDF2B0" : loc.color;
    ctx.fillText(label, Math.round(x + w / 2), sy + 5);
  }

  // Quest marker '!' or visited checkmark
  const markerX = Math.round(x + w / 2);
  const floatY = Math.round(y - 11 + Math.sin(tick * 4) * 2);
  if (!isVisited) {
    px(ctx, markerX - 5, floatY - 6, 10, 11, PALETTE.outline);
    px(ctx, markerX - 4, floatY - 5, 8, 9, PALETTE.yellow);
    px(ctx, markerX - 1, floatY - 4, 2, 4, PALETTE.outline);
    px(ctx, markerX - 1, floatY + 1, 2, 2, PALETTE.outline);
  } else {
    px(ctx, markerX - 5, floatY - 5, 10, 9, PALETTE.outline);
    px(ctx, markerX - 4, floatY - 4, 8, 7, PALETTE.grassLight);
    px(ctx, markerX - 2, floatY, 1, 1, PALETTE.outline);
    px(ctx, markerX - 1, floatY + 1, 1, 1, PALETTE.outline);
    px(ctx, markerX, floatY, 1, 1, PALETTE.outline);
    px(ctx, markerX + 1, floatY - 1, 1, 1, PALETTE.outline);
    px(ctx, markerX + 2, floatY - 2, 1, 1, PALETTE.outline);
  }
}

// Shared responsive interaction prompt helper: [E] on desktop, TAP on touch/mobile
export function isTouchUI() {
  return (
    typeof window !== "undefined" &&
    (Boolean(window.matchMedia?.("(pointer: coarse)")?.matches) || window.innerWidth <= 768)
  );
}

export function actLabel(text) {
  return isTouchUI() ? `TAP: ${text}` : `[E] ${text}`;
}

export function drawWorldPrompt(ctx, loc, tileSize, tick) {
  const cx = Math.round((loc.x + loc.w / 2) * tileSize);
  const py = Math.round(loc.y * tileSize - 25 + Math.sin(tick * 5) * 2);
  const text = actLabel(loc.section.toUpperCase());
  ctx.font = 'bold 5px "Press Start 2P", monospace';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const bw = Math.max(44, text.length * 5.2 + 10);
  const bx = Math.round(cx - bw / 2);
  px(ctx, bx, py, bw, 11, PALETTE.outline);
  px(ctx, bx + 1, py + 1, bw - 2, 9, PALETTE.yellow);
  ctx.fillStyle = PALETTE.outline;
  ctx.fillText(text, cx, py + 6);
  px(ctx, cx - 2, py + 11, 4, 2, PALETTE.outline);
  px(ctx, cx - 1, py + 11, 2, 1, PALETTE.yellow);
}

// 1. HOMETOWN — Storybook Timber-Frame Cottage
function drawHometownCottage(ctx, x, y, w, h, tick, timeId = "day") {
  // Stone brick chimney + weather/time-tinted rising smoke
  px(ctx, x + w - 22, y + 1, 12, 20, PALETTE.outline);
  px(ctx, x + w - 20, y + 3, 8, 16, PALETTE.stone);
  px(ctx, x + w - 23, y, 14, 4, PALETTE.outline);
  px(ctx, x + w - 22, y + 1, 12, 2, PALETTE.stoneLight);
  const s = Math.floor(tick * 2) % 3;
  ctx.fillStyle =
    timeId === "dusk"
      ? "rgba(255, 198, 140, 0.72)"
      : timeId === "night"
        ? "rgba(182, 208, 238, 0.62)"
        : "rgba(245, 234, 205, 0.78)";
  ctx.fillRect(x + w - 18, y - 5 - s * 2, 4, 4);
  ctx.fillRect(x + w - 14 - s, y - 11 - s * 2, 6, 4);

  // Cream plaster walls + stone foundation courses
  px(ctx, x + 5, y + 32, w - 10, h - 32, PALETTE.outline);
  px(ctx, x + 7, y + 34, w - 14, h - 36, PALETTE.cream);
  px(ctx, x + 7, y + 34, w - 14, 3, PALETTE.creamShade); // eaves shadow
  px(ctx, x + 7, y + h - 12, w - 14, 10, PALETTE.stone);
  px(ctx, x + 7, y + h - 6, w - 14, 4, PALETTE.stoneDark);
  // Individual foundation stones
  for (let sx = x + 12; sx < x + w - 12; sx += 10) px(ctx, sx, y + h - 12, 1, 10, PALETTE.outline);

  // Half-timber oak framing
  px(ctx, x + 7, y + 34, 4, h - 46, PALETTE.wood);
  px(ctx, x + w - 11, y + 34, 4, h - 46, PALETTE.wood);
  px(ctx, x + 7, y + 51, w - 14, 3, PALETTE.woodDark);
  px(ctx, x + w / 2 - 14, y + 34, 3, 17, PALETTE.wood);
  px(ctx, x + w / 2 + 11, y + 34, 3, 17, PALETTE.wood);

  // Shingled terracotta gable roof with layered tile seams
  for (let i = 0; i < 6; i++) {
    const rw = w - (5 - i) * 9;
    const rx = x + Math.floor((w - rw) / 2);
    const ry = y + 6 + i * 5;
    px(ctx, rx, ry, rw, 6, PALETTE.outline);
    px(ctx, rx + 2, ry + 1, rw - 4, 4, i % 2 === 0 ? PALETTE.orange : PALETTE.orangeDark);
    for (let tx = rx + 6; tx < rx + rw - 4; tx += 7) {
      px(ctx, tx, ry + 1, 1, 4, "#8F4724");
    }
  }
  // Golden roof ridge & thick timber eaves beam
  px(ctx, x + 22, y + 5, w - 44, 3, PALETTE.orangeLight);
  px(ctx, x + 1, y + 32, w - 2, 4, PALETTE.outline);
  px(ctx, x + 3, y + 33, w - 6, 2, PALETTE.woodLight);

  // Recessed glowing windows with shutters & lush flower boxes
  [x + 15, x + w - 31].forEach((wx) => {
    px(ctx, wx - 3, y + 46, 3, 15, PALETTE.forest);
    px(ctx, wx + 16, y + 46, 3, 15, PALETTE.forest);
    px(ctx, wx, y + 45, 16, 16, PALETTE.outline);
    px(ctx, wx + 2, y + 47, 12, 12, PALETTE.yellow);
    px(ctx, wx + 3, y + 48, 4, 4, "#FFF9D9");
    px(ctx, wx + 7, y + 47, 2, 12, PALETTE.wood);
    px(ctx, wx + 2, y + 52, 12, 2, PALETTE.wood);
    // Flower box
    px(ctx, wx - 1, y + 60, 18, 4, PALETTE.woodDark);
    px(ctx, wx + 1, y + 58, 3, 2, PALETTE.red);
    px(ctx, wx + 6, y + 58, 3, 2, PALETTE.yellow);
    px(ctx, wx + 11, y + 58, 3, 2, PALETTE.skyLight);
  });

  // Arched plank door with brass knob & stone welcome step
  px(ctx, x + w / 2 - 11, y + h - 4, 22, 4, PALETTE.stoneLight);
  px(ctx, x + w / 2 - 9, y + h - 28, 18, 26, PALETTE.outline);
  px(ctx, x + w / 2 - 7, y + h - 26, 14, 24, PALETTE.wood);
  px(ctx, x + w / 2 - 5, y + h - 24, 10, 20, PALETTE.woodLight);
  px(ctx, x + w / 2 - 1, y + h - 24, 1, 20, PALETTE.woodDark);
  px(ctx, x + w / 2 + 2, y + h - 13, 3, 3, PALETTE.yellow);
}

// 2. CREATIVE FORGE — Brick & Brass Artisan Tech Workshop
function drawCreativeForge(ctx, x, y, w, h, tick, timeId = "day") {
  const flicker = Math.sin(tick * 7) > 0 ? PALETTE.yellow : PALETTE.orangeLight;
  // Tall riveted smelter chimney
  px(ctx, x + 10, y - 6, 16, 30, PALETTE.outline);
  px(ctx, x + 12, y - 4, 12, 26, PALETTE.brick);
  px(ctx, x + 12, y + 2, 12, 2, PALETTE.navy); // iron band
  px(ctx, x + 12, y + 12, 12, 2, PALETTE.navy);
  const s = Math.floor(tick * 2.6) % 3;
  ctx.fillStyle =
    timeId === "dusk"
      ? "rgba(255, 188, 124, 0.74)"
      : timeId === "night"
        ? "rgba(170, 198, 228, 0.62)"
        : "rgba(214, 198, 165, 0.78)";
  ctx.fillRect(x + 15, y - 12 - s * 3, 5, 5);
  ctx.fillRect(x + 20 + s, y - 18 - s * 2, 7, 4);

  // Brick & ashlar stone workshop walls with corner quoins
  px(ctx, x + 3, y + 30, w - 6, h - 30, PALETTE.outline);
  px(ctx, x + 5, y + 32, w - 10, h - 34, PALETTE.stoneDark);
  px(ctx, x + 5, y + 32, w - 10, h - 50, PALETTE.brick);
  for (let by = y + 38; by < y + h - 20; by += 7) {
    px(ctx, x + 5, by, w - 10, 1, PALETTE.brickDark);
  }
  // Stone corner quoins
  for (let qy = y + 34; qy < y + h - 6; qy += 8) {
    px(ctx, x + 5, qy, 5, 5, PALETTE.stone);
    px(ctx, x + w - 10, qy, 5, 5, PALETTE.stone);
  }

  // Heavy shingled slate roof with brass trim
  px(ctx, x - 1, y + 11, w + 2, 23, PALETTE.outline);
  px(ctx, x + 1, y + 13, w - 2, 19, PALETTE.navy);
  px(ctx, x + 3, y + 15, w - 6, 4, "#2F4A75");
  for (let rx = x + 8; rx < x + w - 8; rx += 9) {
    px(ctx, rx, y + 15, 1, 14, "#0E1729");
  }
  px(ctx, x + 1, y + 29, w - 2, 3, PALETTE.yellow);

  // Glowing arched forge furnace window with iron grate
  px(ctx, x + 13, y + 46, 24, 20, PALETTE.outline);
  px(ctx, x + 15, y + 48, 20, 16, PALETTE.orangeDark);
  px(ctx, x + 17, y + 50, 16, 12, PALETTE.orange);
  px(ctx, x + 20, y + 52, 10, 10, flicker);
  px(ctx, x + 24, y + 48, 2, 16, PALETTE.outline);

  // Double workshop doors with brass rivets
  px(ctx, x + w - 36, y + h - 30, 24, 30, PALETTE.outline);
  px(ctx, x + w - 34, y + h - 28, 20, 28, PALETTE.woodDark);
  px(ctx, x + w - 32, y + h - 26, 16, 26, PALETTE.wood);
  px(ctx, x + w - 25, y + h - 26, 2, 26, PALETTE.outline);
  px(ctx, x + w - 28, y + h - 14, 2, 2, PALETTE.yellow);
  px(ctx, x + w - 22, y + h - 14, 2, 2, PALETTE.yellow);

  // Hanging gear / anvil signboard (subtle breeze sway)
  const signSway = Math.sin(tick * 2.4) > 0.55 ? 1 : 0;
  px(ctx, x + w - 32 + signSway, y + 36, 16, 10, PALETTE.outline);
  px(ctx, x + w - 30 + signSway, y + 38, 12, 6, PALETTE.yellow);
  px(ctx, x + w - 27 + signSway, y + 40, 6, 2, PALETTE.outline);
}

// 3. GUILD HALL — Grand Royal Manor with Pillars & Waving Banners
function drawGuildHall(ctx, x, y, w, h, tick) {
  const glow = Math.sin(tick * 5) > 0 ? PALETTE.yellow : PALETTE.orange;
  // Grand limestone walls & foundation
  px(ctx, x + 3, y + 30, w - 6, h - 30, PALETTE.outline);
  px(ctx, x + 5, y + 32, w - 10, h - 34, PALETTE.creamShade);
  px(ctx, x + 5, y + 32, w - 10, 12, PALETTE.cream);
  px(ctx, x + 5, y + h - 8, w - 10, 6, PALETTE.stoneDark);

  // Fluted stone pillars with capitals
  [x + 8, x + w - 18].forEach((pxl) => {
    px(ctx, pxl, y + 32, 10, h - 34, PALETTE.stoneLight);
    px(ctx, pxl + 7, y + 32, 3, h - 34, PALETTE.stoneDark);
    px(ctx, pxl - 1, y + 32, 12, 4, PALETTE.cream);
    px(ctx, pxl - 1, y + h - 10, 12, 4, PALETTE.stone);
  });

  // Shingled royal purple hip roof + gold ridge cresting
  for (let i = 0; i < 6; i++) {
    const rw = w - (5 - i) * 8;
    const rx = x + Math.floor((w - rw) / 2);
    const ry = y + 3 + i * 5;
    px(ctx, rx, ry, rw, 6, PALETTE.outline);
    px(ctx, rx + 2, ry + 1, rw - 4, 4, i % 2 === 0 ? PALETTE.purple : PALETTE.purpleDark);
  }
  px(ctx, x + 2, y + 30, w - 4, 4, PALETTE.yellow);
  // Roof crest diamond
  px(ctx, x + w / 2 - 5, y + 7, 10, 10, PALETTE.outline);
  px(ctx, x + w / 2 - 3, y + 9, 6, 6, PALETTE.yellow);
  px(ctx, x + w / 2 - 1, y + 11, 2, 2, "#FFFFFF");

  // Swaying royal guild banners
  const flagSway = Math.sin(tick * 2.8) > 0.35 ? 1 : 0;
  [x + 21, x + w - 33].forEach((bx) => {
    px(ctx, bx, y + 36, 12, 20, PALETTE.outline);
    px(ctx, bx + 2, y + 38, 8, 15, PALETTE.purple);
    px(ctx, bx + 5, y + 41, 2, 7, PALETTE.yellow);
    if (flagSway) px(ctx, bx + 2, y + 54, 7, 2, PALETTE.purpleDark);
  });

  // Grand double doors & flickering braziers
  px(ctx, x + w / 2 - 12, y + h - 30, 24, 30, PALETTE.outline);
  px(ctx, x + w / 2 - 10, y + h - 28, 20, 28, PALETTE.woodDark);
  px(ctx, x + w / 2 - 8, y + h - 26, 16, 26, PALETTE.wood);
  px(ctx, x + w / 2 - 1, y + h - 26, 2, 26, PALETTE.outline);
  px(ctx, x + w / 2 - 4, y + h - 14, 2, 2, PALETTE.yellow);
  px(ctx, x + w / 2 + 2, y + h - 14, 2, 2, PALETTE.yellow);

  px(ctx, x + w / 2 - 17, y + h - 22, 4, 7, glow);
  px(ctx, x + w / 2 + 13, y + h - 22, 4, 7, glow);
}

// 4. INVENTORY ROOM — Scholar's Domed Archive & Observatory
function drawInventoryRoom(ctx, x, y, w, h, tick) {
  const pulse = Math.sin(tick * 3.5) > 0 ? PALETTE.skyLight : PALETTE.sky;
  // Clean cream-stone vault walls with corner pilasters
  px(ctx, x + 5, y + 32, w - 10, h - 32, PALETTE.outline);
  px(ctx, x + 7, y + 34, w - 14, h - 36, PALETTE.cream);
  px(ctx, x + 7, y + h - 12, w - 14, 10, PALETTE.stoneDark);
  px(ctx, x + 7, y + 34, 4, h - 46, PALETTE.stoneLight);
  px(ctx, x + w - 11, y + 34, 4, h - 46, PALETTE.stoneLight);

  // Tiered glazed sky-blue dome with brass ribs & spire
  px(ctx, x + 8, y + 6, w - 16, 26, PALETTE.outline);
  px(ctx, x + 10, y + 8, w - 20, 22, PALETTE.sky);
  px(ctx, x + 16, y + 3, w - 32, 9, PALETTE.outline);
  px(ctx, x + 18, y + 5, w - 36, 7, PALETTE.skyLight);
  // Vertical golden dome rib
  px(ctx, x + w / 2 - 1, y + 5, 2, 25, PALETTE.yellow);
  px(ctx, x + 2, y + 28, w - 4, 6, PALETTE.outline);
  px(ctx, x + 4, y + 30, w - 8, 3, PALETTE.navy);
  px(ctx, x + w / 2 - 2, y - 4, 4, 9, PALETTE.yellow);
  px(ctx, x + w / 2 - 1, y - 5, 2, 2, "#FFFFFF");

  // Tall glowing stained-glass archive windows
  [x + 16, x + w - 28].forEach((wx) => {
    px(ctx, wx, y + 45, 12, 19, PALETTE.outline);
    px(ctx, wx + 2, y + 47, 8, 15, pulse);
    px(ctx, wx + 5, y + 47, 2, 15, PALETTE.navy);
  });

  // Ornate brass-trimmed vault door
  px(ctx, x + w / 2 - 11, y + h - 27, 22, 27, PALETTE.outline);
  px(ctx, x + w / 2 - 9, y + h - 25, 18, 25, PALETTE.navy);
  px(ctx, x + w / 2 - 7, y + h - 23, 14, 21, "#2A4D78");
  px(ctx, x + w / 2 - 3, y + h - 15, 6, 6, PALETTE.yellow);
  px(ctx, x + w / 2 - 1, y + h - 13, 2, 2, PALETTE.outline);
}

// 5. QUEST BOARD — Ornate Town Notice Pavilion
function drawQuestBoard(ctx, x, y, w, h, tick) {
  // Stone-anchored timber posts
  px(ctx, x + 6, y + 29, 8, 19, PALETTE.outline);
  px(ctx, x + 8, y + 30, 4, 17, PALETTE.woodDark);
  px(ctx, x + w - 14, y + 29, 8, 19, PALETTE.outline);
  px(ctx, x + w - 12, y + 30, 4, 17, PALETTE.woodDark);

  // Carved wooden notice frame
  px(ctx, x + 1, y + 6, w - 2, 28, PALETTE.outline);
  px(ctx, x + 3, y + 8, w - 6, 24, PALETTE.wood);
  px(ctx, x + 5, y + 10, w - 10, 20, PALETTE.woodLight);

  // Steep shingled forest-green gable canopy with brass corners
  px(ctx, x - 2, y + 1, w + 4, 8, PALETTE.outline);
  px(ctx, x, y + 2, w, 6, PALETTE.forest);
  px(ctx, x + 2, y + 2, w - 4, 2, "#88CC6E");
  px(ctx, x, y + 6, 3, 3, PALETTE.yellow);
  px(ctx, x + w - 3, y + 6, 3, 3, PALETTE.yellow);

  // Pinned parchments & fluttering gold notice
  const wave = Math.sin(tick * 3) > 0.6 ? 1 : 0;
  px(ctx, x + 9, y + 13, 11, 13, PALETTE.cream);
  px(ctx, x + 11, y + 16, 7, 1, PALETTE.wood);
  px(ctx, x + 11, y + 19, 6, 1, PALETTE.wood);
  px(ctx, x + 13, y + 12, 3, 2, PALETTE.red);

  px(ctx, x + 24, y + 12 + wave, 14, 14, PALETTE.yellow);
  px(ctx, x + 26, y + 15 + wave, 10, 1, PALETTE.woodDark);
  px(ctx, x + 26, y + 18 + wave, 8, 1, PALETTE.woodDark);
  px(ctx, x + 30, y + 11 + wave, 3, 2, PALETTE.red);

  px(ctx, x + 42, y + 13, 12, 12, PALETTE.creamShade);
  px(ctx, x + 44, y + 16, 8, 1, PALETTE.wood);
  px(ctx, x + 44, y + 19, 6, 1, PALETTE.wood);
  px(ctx, x + 47, y + 12, 3, 2, PALETTE.red);
}
