using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NutritionService.Features.Meal.AnalyzeMealByPhotoResponse;

namespace NutritionService.Controllers;

[Authorize]
[ApiController]
[Route("api/meals")]
public class MealController(ISender sender) : BaseController
{
    [HttpPost("photo")]
    [RequestSizeLimit(10 * 1024 * 1024)]
    public async Task<IActionResult> AnalyzePhoto(IFormFile file)
    {
        var userId = GetUserId();
        
        var result = await sender.Send(new AnalyzeMealByPhotoQuery(userId, file));
        if (result == null)
        {
            return BadRequest();
        }

        return Ok(result);
    }
}