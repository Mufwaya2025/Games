/**
 * PWA Icon Generator
 * Creates app icons in multiple sizes from a base design
 */

const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

// Create icons directory
const iconsDir = path.join(process.cwd(), 'public', 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

// Icon sizes to generate
const sizes = [192, 512];
const iconColor = '#3b82f6'; // Primary color

function createIcon(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  // Background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);

  // Draw rounded rectangle
  const radius = size * 0.15;
  ctx.beginPath();
  ctx.roundRect(0, 0, size, size, radius);
  ctx.fillStyle = iconColor;
  ctx.fill();

  // Draw game controller icon
  const centerX = size / 2;
  const centerY = size / 2;
  const iconSize = size * 0.5;

  // Draw gamepad shape
  ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.beginPath();
  ctx.roundRect(centerX - iconSize/2, centerY - iconSize/2.5, iconSize, iconSize * 0.8, radius * 0.3);
  ctx.fill();

  // Draw D-pad
  const dpadSize = iconSize * 0.6;
  const dpadX = centerX - dpadSize * 1.5;
  const dpadY = centerY + iconSize * 0.1;

  // D-pad buttons
  ctx.fillStyle = '#1e1e1e';
  [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([x, y]) => {
    ctx.beginPath();
    ctx.roundRect(dpadX + x * dpadSize, dpadY + y * dpadSize, dpadSize * 0.4, dpadSize * 0.3, 3);
    ctx.fill();
  });

  // Action buttons (A, B, X, Y)
  const btnSize = dpadSize * 0.35;
  const btnY = dpadY - iconSize * 0.2;

  [
    { x: 0, y: 0, label: 'A' },
    { x: 1, y: 0, label: 'B' },
    { x: 2, y: 0, label: 'X' },
    { x: 3, y: 0, label: 'Y' },
  ].forEach((btn, index) => {
    const btnX = dpadX + (index < 2 ? 0 : 2) * (dpadSize + btnSize + dpadSize * 0.2);
    ctx.fillStyle = '#2d2d2d';
    ctx.beginPath();
    ctx.roundRect(btnX, btnY, btnSize, btnSize * 0.2, 3);
    ctx.fill();

    // Add letter
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${btnSize * 0.5}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(btn.label, btnX + btnSize/2, btnY + btnSize/2 + btnSize * 0.1);
  });

  // Start button (center)
  const startSize = dpadSize * 0.5;
  const startY = dpadY - iconSize * 0.35;
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.arc(centerX, startY, startSize, 0, Math.PI * 2);
  ctx.fill();

  // Write to file
  const outputPath = path.join(iconsDir, `icon-${size}x${size}.png`);
  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(outputPath, buffer);

  console.log(`✅ Created icon: ${outputPath}`);
}

// Generate all sizes
sizes.forEach(size => createIcon(size));

console.log('🎨 PWA icons generated successfully!');
