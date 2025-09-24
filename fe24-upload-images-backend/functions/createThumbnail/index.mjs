import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { s3 } from "../../services/s3.mjs";
import sharp from "sharp";

const streamToBuffer = async (stream) => {
  return new Promise((resolve, reject) => {
    const chunks = [];
    stream.on("data", (chunk) => {
      chunks.push(chunk);
    }); // chunk = en del av bildenß
    stream.on("end", () => resolve(Buffer.concat(chunks)));
  });
};

export const handler = async (event) => {
  console.log("S3 event: ", JSON.stringify(event));
  const BUCKET = "fe24-images-bucket";

  for (const record of event.Records) {
    const key = record.s3.object.key;

    try {
      // Hämta bilden från S3 bucket
      const getCommand = new GetObjectCommand({
        Bucket: BUCKET,
        Key: key,
      });
      const image = await s3.send(getCommand);
      const bufferImage = await streamToBuffer(image.Body);

      // Skapa thumbnail med Sharp

      console.log("Buffer: ", bufferImage);

      const thumbnail = await sharp(bufferImage).resize(200, 200).toBuffer();

      const putCommand = new PutObjectCommand({
        Bucket: BUCKET,
        Key: `thumbnails/${key}`,
        Body: thumbnail,
        ContentType: image.ContentType,
      });

      await s3.send(putCommand);
      console.log("Thumbnail created");
    } catch (error) {
      console.log("ERROR: ", error);
    }
  }
};
