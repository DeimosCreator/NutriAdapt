using LabService.Models.Dtos;

namespace LabService.Models;

public class LabReport
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public required string UserId { get; set; }
    public required string FileKey { get; set; }
    public DateTime UploadedAt { get; set; } = DateTime.UtcNow;

    public List<LabBiomarkerDto> Biomarkers { get; set; } = [];
    public List<string> Recommendations { get; set; } = [];
}