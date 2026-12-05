
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WorkspaceService.Data;
using WorkspaceService.Dtos;
using WorkspaceService.Models;

namespace WorkspaceService.Controllers;

[ApiController]
[Route("api/checklist")]
[Authorize]
public class ChecklistController : ControllerBase
{
    private const int MaxAttachedNotes = 4;

    private readonly NotesDbContext _db;

    public ChecklistController(NotesDbContext db)
    {
        _db = db;
    }

    private Guid UserId => Guid.Parse(User.FindFirst("sub")!.Value);

    [HttpGet]
    public async Task<IActionResult> List([FromQuery] string? q)
    {
        var query = _db.ChecklistItems
            .Where(x => x.UserId == UserId);

        if (!string.IsNullOrWhiteSpace(q))
        {
            var term = q.Trim();

            query = query.Where(x =>
                x.Title.Contains(term) ||
                x.Content.Contains(term));
        }

        var items = await query
            .OrderByDescending(x => x.CreatedAt)
            .ToListAsync();

        if (items.Count == 0)
            return Ok(new List<ChecklistItemDto>());

        var itemIds = items.Select(x => x.Id).ToList();

        var attachedNotes = await _db.ChecklistItemNotes
            .Where(x => itemIds.Contains(x.ChecklistItemId))
            .Join(
                _db.Notes.Where(n => n.UserId == UserId),
                link => link.NoteId,
                note => note.Id,
                (link, note) => new
                {
                    link.ChecklistItemId,
                    Note = new ChecklistNoteDto(
                        note.Id,
                        note.Title,
                        note.Content,
                        note.UpdatedAt
                    )
                })
            .ToListAsync();

        var notesByItem = attachedNotes
            .GroupBy(x => x.ChecklistItemId)
            .ToDictionary(
                group => group.Key,
                group => group
                    .Select(x => x.Note)
                    .ToList()
            );

        var result = items.Select(item =>
            new ChecklistItemDto(
                item.Id,
                item.Title,
                item.Content,
                item.IsCompleted,
                item.CreatedAt,
                item.UpdatedAt,
                notesByItem.TryGetValue(item.Id, out var notes)
                    ? notes
                    : new List<ChecklistNoteDto>()
            )
        ).ToList();

        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> Get(Guid id)
    {
        var item = await _db.ChecklistItems
            .FirstOrDefaultAsync(x =>
                x.Id == id && x.UserId == UserId);

        if (item is null)
            return NotFound();

        return Ok(await ToDto(item));
    }

    [HttpPost]
    public async Task<IActionResult> Create(ChecklistItemCreateDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Title))
            return BadRequest("Title is required.");

        if (dto.Title.Trim().Length > 200)
            return BadRequest("Title cannot exceed 200 characters.");

        var item = new ChecklistItem
        {
            UserId = UserId,
            Title = dto.Title.Trim(),
            Content = dto.Content
        };

        _db.ChecklistItems.Add(item);

        await _db.SaveChangesAsync();

        return CreatedAtAction(
            nameof(Get),
            new { id = item.Id },
            await ToDto(item)
        );
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(
        Guid id,
        ChecklistItemUpdateDto dto)
    {
        var item = await _db.ChecklistItems
            .FirstOrDefaultAsync(x =>
                x.Id == id && x.UserId == UserId);

        if (item is null)
            return NotFound();

        if (string.IsNullOrWhiteSpace(dto.Title))
            return BadRequest("Title is required.");

        if (dto.Title.Trim().Length > 200)
            return BadRequest("Title cannot exceed 200 characters.");

        item.Title = dto.Title.Trim();
        item.Content = dto.Content;
        item.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();

        return NoContent();
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var item = await _db.ChecklistItems
            .FirstOrDefaultAsync(x =>
                x.Id == id && x.UserId == UserId);

        if (item is null)
            return NotFound();

        _db.ChecklistItems.Remove(item);

        await _db.SaveChangesAsync();

        return NoContent();
    }

    [HttpPatch("{id:guid}/complete")]
    public async Task<IActionResult> SetCompletion(
        Guid id,
        ChecklistCompletionDto dto)
    {
        var item = await _db.ChecklistItems
            .FirstOrDefaultAsync(x =>
                x.Id == id && x.UserId == UserId);

        if (item is null)
            return NotFound();

        item.IsCompleted = dto.IsCompleted;
        item.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();

        return NoContent();
    }

    [HttpPost("{id:guid}/notes/{noteId:guid}")]
    public async Task<IActionResult> AttachNote(
        Guid id,
        Guid noteId)
    {
        var item = await _db.ChecklistItems
            .FirstOrDefaultAsync(x =>
                x.Id == id && x.UserId == UserId);

        if (item is null)
            return NotFound("Checklist item not found.");

        var note = await _db.Notes
            .FirstOrDefaultAsync(x =>
                x.Id == noteId && x.UserId == UserId);

        if (note is null)
            return NotFound("Note not found.");

        var alreadyAttached = await _db.ChecklistItemNotes
            .AnyAsync(x =>
                x.ChecklistItemId == id &&
                x.NoteId == noteId);

        if (alreadyAttached)
            return Conflict("Note is already attached.");

        var attachedCount = await _db.ChecklistItemNotes
            .CountAsync(x => x.ChecklistItemId == id);

        if (attachedCount >= MaxAttachedNotes)
            return Conflict("Maximum of 4 attached notes allowed.");

        _db.ChecklistItemNotes.Add(new ChecklistItemNote
        {
            ChecklistItemId = id,
            NoteId = noteId
        });

        await _db.SaveChangesAsync();

        return NoContent();
    }

    [HttpDelete("{id:guid}/notes/{noteId:guid}")]
    public async Task<IActionResult> DetachNote(
        Guid id,
        Guid noteId)
    {
        var item = await _db.ChecklistItems
            .FirstOrDefaultAsync(x =>
                x.Id == id && x.UserId == UserId);

        if (item is null)
            return NotFound("Checklist item not found.");

        var link = await _db.ChecklistItemNotes
            .FirstOrDefaultAsync(x =>
                x.ChecklistItemId == id &&
                x.NoteId == noteId);

        if (link is null)
            return NotFound("Attached note not found.");

        _db.ChecklistItemNotes.Remove(link);

        await _db.SaveChangesAsync();

        return NoContent();
    }

    private async Task<ChecklistItemDto> ToDto(ChecklistItem item)
    {
        var notes = await _db.ChecklistItemNotes
            .Where(x => x.ChecklistItemId == item.Id)
            .Join(
                _db.Notes.Where(n => n.UserId == UserId),
                link => link.NoteId,
                note => note.Id,
                (link, note) => new ChecklistNoteDto(
                    note.Id,
                    note.Title,
                    note.Content,
                    note.UpdatedAt
                ))
            .ToListAsync();

        return new ChecklistItemDto(
            item.Id,
            item.Title,
            item.Content,
            item.IsCompleted,
            item.CreatedAt,
            item.UpdatedAt,
            notes
        );
    }
}
