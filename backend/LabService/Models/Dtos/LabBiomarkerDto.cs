namespace LabService.Models.Dtos;

public record LabBiomarkerDto(
    string Name,
    double Value,
    string Unit,
    double? ReferenceMin,
    double? ReferenceMax);