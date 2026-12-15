using LabService.Models.Enums;

namespace LabService.Models.Dtos;

public record LabTaskState(
    Guid TaskId,
    string UserId,
    LabTaskStatus Status,
    int? ReportId = null,
    string? ErrorMessage = null);