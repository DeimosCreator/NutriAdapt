using MediatR;

namespace LabService.Features.Labs.GetLabReportById;

public record GetLabReportByIdQuery(int ReportId, string UserId) : IRequest<LabReportResponse?>;