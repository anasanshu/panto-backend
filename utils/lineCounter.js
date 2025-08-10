const tar = require('tar-stream');
const zlib = require('zlib');
const path = require('path');

const allowedExts = new Set([
  '.js','.ts','.jsx','.tsx','.java','.py','.go','.c','.cpp','.h','.hpp',
  '.rb','.php','.rs','.swift','.kt','.scala','.sh','.html','.css','.md','.json','.yml','.yaml','.txt','.cs'
]);

async function countLinesFromTarGzStream(stream){
  return new Promise((resolve, reject) => {
    const extract = tar.extract();
    let total = 0;
    extract.on('entry', (header, fileStream, next) => {
      if(header.type === 'file'){
        const ext = path.extname(header.name).toLowerCase();
        if(allowedExts.has(ext)){
          let leftover = '';
          fileStream.on('data', chunk => {
            const s = leftover + chunk.toString('utf8', 0, chunk.length);
            const parts = s.split('\n');
            leftover = parts.pop();
            total += parts.length;
          });
          fileStream.on('end', () => { if(leftover) total++; leftover = ''; next(); });
          fileStream.on('error', err => reject(err));
        } else {
          fileStream.resume();
          fileStream.on('end', next);
        }
      } else {
        fileStream.resume();
        fileStream.on('end', next);
      }
    });
    extract.on('finish', () => resolve(total));
    const gunzip = zlib.createGunzip();
    stream.pipe(gunzip).pipe(extract);
  });
}

module.exports = { countLinesFromTarGzStream };
