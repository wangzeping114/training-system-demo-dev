namespace TrainingSystem.Api.Contracts;

public sealed record LoginRequest(string? Username, string? Password, bool? RememberMe);
