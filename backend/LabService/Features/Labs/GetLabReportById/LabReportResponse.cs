using LabService.Models.Dtos;

namespace LabService.Features.Labs.GetLabReportById;

public record LabReportResponse(
    int Id,
    DateTime UploadedAt,
    List<LabBiomarkerDto> Biomarkers,
    List<string> Recommendations);