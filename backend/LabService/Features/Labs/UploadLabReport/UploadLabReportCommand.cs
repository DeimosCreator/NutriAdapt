using LabService.Models.Dtos;
using MediatR;

namespace LabService.Features.Labs.UploadLabReport;

public record UploadLabReportCommand(string UserId, IFormFile File) : IRequest<LabTaskState>;