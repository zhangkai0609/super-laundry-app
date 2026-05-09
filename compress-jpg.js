const sharp = require('sharp');
const path = require('path');

const assetsDir = path.join(__dirname, 'super-laundry-assets');

async function compressJpg(filename) {
  const filePath = path.join(assetsDir, filename);
  const stat = require('fs').statSync(filePath);
  const oldSize = stat.size;

  try {
    const img = sharp(filePath);
    const metadata = await img.metadata();
    
    let resizeOptions = {};
    if (metadata.width > 800) {
      resizeOptions.width = 800;
    }

    const buffer = await img
      .resize(resizeOptions)
      .jpeg({ quality: 80, mozjpeg: true })
      .toBuffer();

    require('fs').writeFileSync(filePath, buffer);
    const newSize = require('fs').statSync(filePath).size;
    const saved = ((oldSize - newSize) / oldSize * 100).toFixed(1);
    console.log(`✓ ${filename}: ${(oldSize/1024).toFixed(0)}KB → ${(newSize/1024).toFixed(0)}KB (节省 ${saved}%)`);
  } catch (err) {
    console.error(`✗ ${filename}: 失败 - ${err.message}`);
  }
}

async function main() {
  await compressJpg('product-300g-front.jpg');
  await compressJpg('product-300g-pods.jpg');
  console.log('完成！');
}

main().catch(console.error);
