
namespace WorkspaceService.Dtos;

public record ChecklistItemCreateDto(string Title, string Content);

public record ChecklistItemUpdateDto(string Title, string Content);

public record ChecklistCompletionDto(bool IsCompleted);

public record ChecklistNoteDto(
    Guid Id,
    string Title,
    string Content,
    DateTime UpdatedAt
);

public record ChecklistItemDto(
    Guid Id,
    string Title,
    string Content,
    bool IsCompleted,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    List<ChecklistNoteDto> Notes
);
