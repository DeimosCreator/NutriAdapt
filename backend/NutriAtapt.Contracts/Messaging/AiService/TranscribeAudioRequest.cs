namespace NutriAtapt.Contracts.Messaging.AiService;

public record TranscribeAudioRequest(
    string BucketName,
    string FileKey,
    string FileExtension);