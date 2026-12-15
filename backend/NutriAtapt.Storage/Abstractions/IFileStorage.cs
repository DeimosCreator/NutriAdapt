namespace NutriAtapt.Storage.Abstractions;

public interface IFileStorage
{
    Task<byte[]> DownloadBytesAsync(string bucketName, string fileKey, CancellationToken ct = default);
    Task UploadAsync(string bucketName, string fileKey, Stream stream, string contentType, CancellationToken ct = default);
}