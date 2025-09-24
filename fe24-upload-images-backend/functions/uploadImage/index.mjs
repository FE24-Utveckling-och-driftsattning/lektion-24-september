import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { s3 } from "../../services/s3.mjs";

export const handler = async (event) => {
  const { filename, filetype } = JSON.parse(event.body); // { filename: "screenshot.png", filetype: "image/png"}
  const BUCKET = "fe24-images-bucket";

  const command = new PutObjectCommand({
    Bucket: BUCKET,
    Key: `images/${filename}`,
    ContentType: filetype,
  });

  const url = await getSignedUrl(s3, command, { expiresIn: 300 }); // 5 min

  return {
    statusCode: 200,
    body: JSON.stringify({ url }),
  };
};
