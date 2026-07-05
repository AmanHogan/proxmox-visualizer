import { S3Client, ListBucketsCommand, ListObjectsV2Command } from "@aws-sdk/client-s3";
import { getConfig } from "@/lib/env";

/**
 * Fetches bucket names and total sizes from MinIO via the S3 API.
 * Returns null if MinIO is not configured in env.
 * @returns bucket summaries or null
 */
export async function fetchMinioBuckets(): Promise<MinioBucketSummary[] | null> {
  const { minio } = getConfig();
  if (!minio) return null;

  const client = new S3Client({
    endpoint: minio.endpoint,
    region: "us-east-1",
    credentials: { accessKeyId: minio.accessKey, secretAccessKey: minio.secretKey },
    forcePathStyle: true,
  });

  try {
    const { Buckets } = await client.send(new ListBucketsCommand({}));
    if (!Buckets) return [];

    const summaries = await Promise.all(
      Buckets.map(async (bucket): Promise<MinioBucketSummary> => {
        const name = bucket.Name ?? "unknown";
        let sizeBytes = 0;
        let objectCount = 0;

        try {
          let continuationToken: string | undefined;
          do {
            const res = await client.send(
              new ListObjectsV2Command({
                Bucket: name,
                ContinuationToken: continuationToken,
              })
            );
            for (const obj of res.Contents ?? []) {
              sizeBytes += obj.Size ?? 0;
              objectCount++;
            }
            continuationToken = res.NextContinuationToken;
          } while (continuationToken);
        } catch {
          // Bucket may be empty or inaccessible — return zeros
        }

        return { name, sizeBytes, objectCount };
      })
    );

    return summaries;
  } catch {
    return [];
  }
}

export interface MinioBucketSummary {
  name: string;
  sizeBytes: number;
  objectCount: number;
}
