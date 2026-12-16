using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NutritionService.Features.Meal.AnalyzeMealByAudioResponse;
using NutritionService.Features.Meal.AnalyzeMealByPhotoResponse;
using NutritionService.Models.Entities.Dtos;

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
    
    [HttpPost("audio")]
    [RequestSizeLimit(10 * 1024 * 1024)]
    [ProducesResponseType(typeof(MealResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> AnalyzeByAudio(IFormFile file, CancellationToken ct)
    {
        var userId = GetUserId();
        
        var result = await sender.Send(new AnalyzeMealByAudioQuery(userId, file), ct);
        return result is null ? BadRequest("Не удалось обработать аудиофайл.") : Ok(result);
    }
}