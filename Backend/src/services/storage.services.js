const Imagekit = require('@imagekit/nodejs').default || require('@imagekit/nodejs');

function getClient() {
    const rawKey = (process.env.IMAGEKIT_PRIVATE_KEY || '').trim().replace(/^["']|["':]+$/g, '');
    return new Imagekit({
        privateKey: rawKey,
    });
}

async function uploadFile({ buffer, filename, folder = "/cohort-2/moodify" }) {
    if (!buffer) {
        throw new Error("No buffer provided for uploadFile");
    }
    const client = getClient();
    const filePayload = await Imagekit.toFile(Buffer.from(buffer));
    const file = await client.files.upload({
        file: filePayload,
        fileName: filename,
        folder: folder
    });
    return file;
}

module.exports = { uploadFile };