namespace NutriAtapt.Storage.Abstractions;

public interface IFileStorage
{
    Task<byte[]> DownloadBytesAsync(string bucketName, string fileKey, CancellationToken ct = default);
}