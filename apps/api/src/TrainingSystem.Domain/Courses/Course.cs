namespace TrainingSystem.Domain.Courses;

public sealed class Course
{
    private Course()
    {
    }

    public Course(
        string title,
        string description,
        string? coverImageUrl,
        string instructorName,
        CourseCategory category,
        CourseDifficulty difficulty,
        DateTime createdAt,
        int durationMinutes)
    {
        Title = RequiredText(title, nameof(title), 200);
        Description = RequiredText(description, nameof(description), 1000);
        CoverImageUrl = OptionalText(coverImageUrl, nameof(coverImageUrl), 512);
        InstructorName = RequiredText(instructorName, nameof(instructorName), 128);

        if (!Enum.IsDefined(category))
        {
            throw new ArgumentOutOfRangeException(nameof(category));
        }

        if (!Enum.IsDefined(difficulty))
        {
            throw new ArgumentOutOfRangeException(nameof(difficulty));
        }

        if (durationMinutes < 0)
        {
            throw new ArgumentOutOfRangeException(nameof(durationMinutes));
        }

        Id = Guid.NewGuid();
        Category = category;
        Difficulty = difficulty;
        CreatedAt = createdAt;
        DurationMinutes = durationMinutes;
    }

    public Guid Id { get; private set; }

    public string Title { get; private set; } = string.Empty;

    public string Description { get; private set; } = string.Empty;

    public string? CoverImageUrl { get; private set; }

    public string InstructorName { get; private set; } = string.Empty;

    public CourseCategory Category { get; private set; }

    public CourseDifficulty Difficulty { get; private set; }

    public DateTime CreatedAt { get; private set; }

    public int DurationMinutes { get; private set; }

    public ICollection<CourseChapter> Chapters { get; private set; } = new List<CourseChapter>();

    private static string RequiredText(string value, string parameterName, int maximumLength)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            throw new ArgumentException("A value is required.", parameterName);
        }

        var trimmedValue = value.Trim();
        if (trimmedValue.Length > maximumLength)
        {
            throw new ArgumentOutOfRangeException(parameterName, $"Value cannot exceed {maximumLength} characters.");
        }

        return trimmedValue;
    }

    private static string? OptionalText(string? value, string parameterName, int maximumLength)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return null;
        }

        var trimmedValue = value.Trim();
        if (trimmedValue.Length > maximumLength)
        {
            throw new ArgumentOutOfRangeException(parameterName, $"Value cannot exceed {maximumLength} characters.");
        }

        return trimmedValue;
    }
}
