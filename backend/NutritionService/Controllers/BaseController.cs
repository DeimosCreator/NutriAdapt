using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;

namespace NutritionService.Controllers;

public class BaseController : ControllerBase
{
    protected string GetUserId() => User.FindFirst(ClaimTypes.NameIdentifier)!.Value;
}