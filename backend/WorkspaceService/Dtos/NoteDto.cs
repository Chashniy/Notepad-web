namespace WorkspaceService.Dtos;

public record NoteCreateDto(string Title, string Content);
public record NoteSummaryDto(Guid Id, string Title, DateTime UpdatedAt);