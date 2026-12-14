using LabService.Data;
using LabService.Models.Dtos;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace LabService.Features.Labs.GetLabReportById;



public class GetLabReportByIdQueryHandler(AppDbContext db)
    : IRequestHandler<GetLabReportByIdQuery, LabReportResponse?>
{
    public async Task<LabReportResponse?> Handle(GetLabReportByIdQuery request, CancellationToken ct)
    {
        var report = await db.LabReports
            .AsNoTracking()
            .FirstOrDefaultAsync(r => r.Id == request.ReportId && r.UserId == request.UserId, ct);

        if (report is null)
            return null;

        return new LabReportResponse(
            report.Id,
            report.UploadedAt,
            report.Biomarkers,
            report.Recommendations);
    }
}