using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NutritionService.Features.Nutrition.GetDailyNutrition;

namespace NutritionService.Controllers;

[ApiController]
[Route("api/nutrition")]
[Authorize]
public class NutritionController(ISender sender) : BaseController
{
    [HttpGet("today")]
    [ProducesResponseType(typeof(DailyNutritionResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetToday(
        [FromQuery] DateOnly? date,
        CancellationToken ct)
    {
        var targetDate = date ?? DateOnly.FromDateTime(DateTime.UtcNow);
        var query = new GetDailyNutritionQuery(GetUserId(), targetDate);
        
        var result = await sender.Send(query, ct);
        return Ok(result);
    }
}