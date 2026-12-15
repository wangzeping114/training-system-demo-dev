namespace TrainingSystem.Domain.Courses;

public sealed class CourseChapter
{
    private CourseChapter()
    {
    }

    public CourseChapter(
        Course course,
        string title,
        int sortOrder,
        int durationMinutes,
        CourseChapter? parent = null)
    {
        ArgumentNullException.ThrowIfNull(course);

        if (string.IsNullOrWhiteSpace(title))
        {
            throw new ArgumentException("Chapter title is required.", nameof(title));
        }

        var trimmedTitle = title.Trim();
        if (trimmedTitle.Length > 200)
        {
            throw new ArgumentOutOfRangeException(nameof(title), "Chapter title cannot exceed 200 characters.");
        }

        if (durationMinutes < 0)
        {
            throw new ArgumentOutOfRangeException(nameof(durationMinutes));
        }

        if (parent is not null && parent.CourseId != course.Id)
        {
            throw new ArgumentException("Parent chapter must belong to the same course.", nameof(parent));
        }

        if (parent?.ParentId is not null)
        {
            throw new ArgumentException("Course chapters cannot have more than two levels.", nameof(parent));
        }

        Id = Guid.NewGuid();
        Course = course;
        CourseId = course.Id;
        Title = trimmedTitle;
        SortOrder = sortOrder;
        DurationMinutes = durationMinutes;
        Parent = parent;
        ParentId = parent?.Id;
        course.Chapters.Add(this);
        parent?.Children.Add(this);
    }

    public Guid Id { get; private set; }

    public Guid CourseId { get; private set; }

    public Course Course { get; private set; } = null!;

    public Guid? ParentId { get; private set; }

    public CourseChapter? Parent { get; private set; }

    public string Title { get; private set; } = string.Empty;

    public int SortOrder { get; private set; }

    public int DurationMinutes { get; private set; }

    public ICollection<CourseChapter> Children { get; private set; } = new List<CourseChapter>();
}
