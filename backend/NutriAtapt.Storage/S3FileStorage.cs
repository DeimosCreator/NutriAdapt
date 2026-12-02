using Amazon.S3;
using NutriAtapt.Storage.Abstractions;

namespace NutriAtapt.Storage;

public class S3FileStorage(IAmazonS3 s3Client) : IFileStorage
{
    public async Task<byte[]> DownloadBytesAsync(string bucketName, string fileKey, CancellationToken ct = default)
    {
        using var response = await s3Client.GetObjectAsync(bucketName, fileKey, ct);
        using var memoryStream = new MemoryStream();
        
        await response.ResponseStream.CopyToAsync(memoryStream, ct);
        return memoryStream.ToArray();
    }
}