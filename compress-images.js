const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const assetsDir = path.join(__dirname, 'super-laundry-assets');
const files = fs.readdirSync(assetsDir);

// 只处理大于 200KB 的图片
const MIN_SIZE = 200 * 1024;

async function compressImage(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext !== '.png' && ext !== '.jpg' && ext !== '.jpeg') return;

  const stat = fs.statSync(filePath);
  if (stat.size < MIN_SIZE) return;

  const oldSize = stat.size;
  const isPng = ext === '.png';

  try {
    let img = sharp(filePath);
    const metadata = await img.metadata();

    // 如果图片宽度超过 800px，缩小尺寸
    let resizeOptions = {};
    if (metadata.width > 800) {
      resizeOptions.width = 800;
    }

    let buffer;
    if (isPng) {
      // PNG: 使用 pngquant 风格压缩
      buffer = await img
        .resize(resizeOptions)
        .png({ quality: 80, compressionLevel: 9, palette: true })
        .toBuffer();
    } else {
      // JPG: 使用 mozjpeg 风格压缩
      buffer = await img
        .resize(resizeOptions)
        .jpeg({ quality: 80, mozjpeg: true })
        .toBuffer();
    }

    fs.writeFileSync(filePath, buffer);
    const newSize = fs.statSync(filePath).size;
    const saved = ((oldSize - newSize) / oldSize * 100).toFixed(1);
    console.log(`✓ ${path.basename(filePath)}: ${(oldSize/1024).toFixed(0)}KB → ${(newSize/1024).toFixed(0)}KB (节省 ${saved}%)`);
  } catch (err) {
    console.error(`✗ ${path.basename(filePath)}: 压缩失败 - ${err.message}`);
  }
}

async function main() {
  console.log('开始压缩图片...\n');
  
  const imageFiles = files.filter(f => {
    const ext = path.extname(f).toLowerCase();
    return ['.png', '.jpg', '.jpeg'].includes(ext);
  });

  for (const file of imageFiles) {
    await compressImage(path.join(assetsDir, file));
  }

  console.log('\n压缩完成！');
}

main().catch(console.error);
