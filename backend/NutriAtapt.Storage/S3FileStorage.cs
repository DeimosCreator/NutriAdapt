using Amazon.S3;
using NutriAtapt.Storage.Abstractions;
using PutObjectRequest = Amazon.S3.Model.PutObjectRequest;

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

    public async Task UploadAsync(string bucketName, string fileKey, Stream stream, string contentType, CancellationToken ct = default)
    {
        var request = new PutObjectRequest
        {
            BucketName = bucketName,
            Key = fileKey,
            InputStream = stream,
            ContentType = contentType
        };

        await s3Client.PutObjectAsync(request, ct);
    }
}