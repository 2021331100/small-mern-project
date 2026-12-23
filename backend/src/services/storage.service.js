const Imagekit = require('@imagekit/nodejs');

let imagekit;

async function uploadImage(buffer, extension) {
  imagekit ??= new Imagekit({ privateKey: process.env.IMAGEKITPRIVATEKEY });
  return imagekit.files.upload({
    file: buffer.toString('base64'),
    fileName: `post.${extension}`,
  });
}

module.exports = { uploadImage };
