const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const assetsDir = path.join(__dirname, 'super-laundry-assets');

async function compressJpg(srcName, tmpName) {
  const srcPath = path.join(assetsDir, srcName);
  const tmpPath = path.join(assetsDir, tmpName);
  const oldSize = fs.statSync(srcPath).size;

  try {
    const img = sharp(tmpPath);
    const metadata = await img.metadata();
    
    let resizeOptions = {};
    if (metadata.width > 800) {
      resizeOptions.width = 800;
    }

    const buffer = await img
      .resize(resizeOptions)
      .jpeg({ quality: 80, mozjpeg: true })
      .toBuffer();

    // 写回原文件
    fs.writeFileSync(srcPath, buffer);
    // 删除临时文件
    fs.unlinkSync(tmpPath);
    
    const newSize = fs.statSync(srcPath).size;
    const saved = ((oldSize - newSize) / oldSize * 100).toFixed(1);
    console.log(`✓ ${srcName}: ${(oldSize/1024).toFixed(0)}KB → ${(newSize/1024).toFixed(0)}KB (节省 ${saved}%)`);
  } catch (err) {
    console.error(`✗ ${srcName}: 失败 - ${err.message}`);
    // 清理临时文件
    try { fs.unlinkSync(tmpPath); } catch(e) {}
  }
}

async function main() {
  await compressJpg('product-300g-front.jpg', 'product-300g-front.tmp.jpg');
  await compressJpg('product-300g-pods.jpg', 'product-300g-pods.tmp.jpg');
  console.log('完成！');
}

main().catch(console.error);
