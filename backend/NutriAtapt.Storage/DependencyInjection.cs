using Amazon.S3;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using NutriAtapt.Storage.Abstractions;
using NutriAtapt.Storage.Options;

namespace NutriAtapt.Storage;

public static class DependencyInjection
{
    public static IServiceCollection AddS3Storage(
        this IServiceCollection services, 
        IConfiguration configuration)
    {
        var options = configuration.GetSection(S3Options.SectionName).Get<S3Options>()
                      ?? throw new InvalidOperationException("Секция S3 не найдена в конфигурации.");

        services.AddSingleton<IAmazonS3>(_ =>
        {
            var config = new AmazonS3Config
            {
                ServiceURL = options.Endpoint,
                ForcePathStyle = true
            };
            return new AmazonS3Client(options.AccessKey, options.SecretKey, config);
        });

        services.AddSingleton<IFileStorage, S3FileStorage>();

        return services;
    }
}