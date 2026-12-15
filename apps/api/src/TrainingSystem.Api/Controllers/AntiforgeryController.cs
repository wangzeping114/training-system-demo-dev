using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Mvc;
using TrainingSystem.Api.Contracts;

namespace TrainingSystem.Api.Controllers;

[ApiController]
[Route("api/antiforgery")]
public sealed class AntiforgeryController(IAntiforgery antiforgery) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType<ApiResponse<AntiforgeryTokenResponse>>(StatusCodes.Status200OK)]
    public ActionResult<ApiResponse<AntiforgeryTokenResponse>> GetToken()
    {
        var tokens = antiforgery.GetAndStoreTokens(HttpContext);
        return Ok(new ApiResponse<AntiforgeryTokenResponse>(
            new AntiforgeryTokenResponse(tokens.RequestToken
                ?? throw new InvalidOperationException("The antiforgery service did not issue a request token."))));
    }
}
