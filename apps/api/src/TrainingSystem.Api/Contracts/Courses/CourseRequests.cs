using Microsoft.AspNetCore.Mvc;

namespace TrainingSystem.Api.Contracts.Courses;

/// <summary>Filters and pages the course directory.</summary>
public sealed record CourseDirectoryRequest
{
    public string? Keyword { get; init; }

    public string? Category { get; init; }

    public string? Difficulty { get; init; }

    public string? Sort { get; init; }

    [FromQuery(Name = "page")]
    public int? Page { get; init; }

    [FromQuery(Name = "size")]
    public int? Size { get; init; }
}

/// <summary>Filters and pages the current student's course collection.</summary>
public sealed record MyCoursesRequest
{
    public string? Tab { get; init; }

    public string? Keyword { get; init; }

    [FromQuery(Name = "page")]
    public int? Page { get; init; }

    [FromQuery(Name = "size")]
    public int? Size { get; init; }
}

/// <summary>Sets the current student's favorite state for a course.</summary>
public sealed record SetCourseFavoriteRequest
{
    public bool? IsFavorite { get; init; }
}
