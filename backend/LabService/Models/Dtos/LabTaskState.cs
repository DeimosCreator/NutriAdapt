using LabService.Models.Enums;

namespace LabService.Models.Dtos;

public record LabTaskState(
    Guid TaskId,
    string UserId,
    LabTaskStatus Status,
    Guid? ReportId = null,
    string? ErrorMessage = null);