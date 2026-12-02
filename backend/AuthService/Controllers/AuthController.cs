
using System.IdentityModel.Tokens.Jwt;
using AuthService.Data;
using AuthService.Dtos;
using AuthService.Models;
using AuthService.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Distributed;

namespace AuthService.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly AuthDbContext _db;
    private readonly TokenService _tokens;
    private readonly IDistributedCache _cache;
    private readonly PasswordHasher<User> _hasher = new();

    public AuthController(
        AuthDbContext db,
        TokenService tokens,
        IDistributedCache cache)
    {
        _db = db;
        _tokens = tokens;
        _cache = cache;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Username) || dto.Username.Length < 3)
            return BadRequest("Username too short");

        if (string.IsNullOrWhiteSpace(dto.Password) || dto.Password.Length < 6)
            return BadRequest("Password too short");

        if (await _db.Users.AnyAsync(u => u.Username == dto.Username))
            return Conflict("Username already taken");

        var user = new User { Username = dto.Username };
        user.PasswordHash = _hasher.HashPassword(user, dto.Password);

        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        return Ok(new AuthResponse(_tokens.Create(user), user.Username));
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginDto dto)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Username == dto.Username);
        if (user is null)
            return Unauthorized();

        var result = _hasher.VerifyHashedPassword(user, user.PasswordHash, dto.Password);
        if (result == PasswordVerificationResult.Failed)
            return Unauthorized();

        return Ok(new AuthResponse(_tokens.Create(user), user.Username));
    }

    [Authorize]
    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        var jti = User.FindFirst(JwtRegisteredClaimNames.Jti)?.Value;
        var expValue = User.FindFirst(JwtRegisteredClaimNames.Exp)?.Value;

        if (string.IsNullOrEmpty(jti) ||
            !long.TryParse(expValue, out var exp))
        {
            return Unauthorized();
        }

        var ttlSeconds = exp - DateTimeOffset.UtcNow.ToUnixTimeSeconds();

        if (ttlSeconds > 0)
        {
            await _cache.SetStringAsync(
                $"revoked:{jti}",
                "1",
                new DistributedCacheEntryOptions
                {
                    AbsoluteExpirationRelativeToNow = TimeSpan.FromSeconds(ttlSeconds)
                },
                HttpContext.RequestAborted);
        }

        return NoContent();
    }
}
