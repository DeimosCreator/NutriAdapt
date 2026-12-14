using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;

namespace LabService.Controllers;

public class BaseController : ControllerBase
{
    protected string GetUserId() => User.FindFirst(ClaimTypes.NameIdentifier)!.Value;
}