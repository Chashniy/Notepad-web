
using Microsoft.EntityFrameworkCore;
using WorkspaceService.Models;

namespace WorkspaceService.Data;

public class NotesDbContext : DbContext
{
    public NotesDbContext(DbContextOptions<NotesDbContext> options)
        : base(options)
    {
    }

    public DbSet<Note> Notes => Set<Note>();

    public DbSet<ChecklistItem> ChecklistItems => Set<ChecklistItem>();

    public DbSet<ChecklistItemNote> ChecklistItemNotes => Set<ChecklistItemNote>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<Note>(e =>
        {
            e.HasKey(x => x.Id);

            e.HasIndex(x => x.UserId);

            e.Property(x => x.Title)
                .HasMaxLength(200)
                .IsRequired();

            e.Property(x => x.Content)
                .IsRequired();
        });

        b.Entity<ChecklistItem>(e =>
        {
            e.HasKey(x => x.Id);

            e.HasIndex(x => x.UserId);

            e.Property(x => x.Title)
                .HasMaxLength(200)
                .IsRequired();

            e.Property(x => x.Content)
                .IsRequired();
        });

        b.Entity<ChecklistItemNote>(e =>
        {
            e.HasKey(x => new { x.ChecklistItemId, x.NoteId });

            e.HasOne<ChecklistItem>()
                .WithMany()
                .HasForeignKey(x => x.ChecklistItemId)
                .OnDelete(DeleteBehavior.Cascade);

            e.HasOne<Note>()
                .WithMany()
                .HasForeignKey(x => x.NoteId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
