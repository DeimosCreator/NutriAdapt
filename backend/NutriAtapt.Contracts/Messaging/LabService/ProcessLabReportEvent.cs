namespace NutriAtapt.Contracts.Messaging.LabService;

public record ProcessLabReportEvent(
    Guid TaskId,
    string UserId,
    string BucketName,
    string FileKey,
    string ContentType);