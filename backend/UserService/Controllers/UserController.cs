using MediatR;
using Microsoft.AspNetCore.Mvc;
using UserService.Features.Users.LoginUser;
using UserService.Features.Users.RegisterUser;

namespace UserService.Controllers;

[ApiController]
[Route("api/users")]
public class UserController(ISender sender) : BaseController
{
    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterUserCommand userCommand)
    {
        var user = await sender.Send(userCommand);
        if (user == null)
        {
            return Conflict("Пользователь уже существует");
        }

        var loginCommand = new LoginUserCommand(userCommand.UserName, userCommand.Password);
        var token = await sender.Send(loginCommand);

        if (token == null)
        {
            return BadRequest();
        }

        return Ok(new
        {
            User = user,
            Tokens = token
        });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginUserCommand userCommand)
    {
        var token = await sender.Send(userCommand);
        if (token == null)
        {
            return Unauthorized("Неверный логин или пароль");
        }

        return Ok(token);
    }
}