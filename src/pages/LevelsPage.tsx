import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Loader2, MoreHorizontal, Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { z } from 'zod';
import { getRoleBadgeVariant } from '@/components/layout/AppLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getApiErrorMessage } from '@/lib/api';
import { levelsService } from '@/services/levels.service';
import type { Level } from '@/types';

const levelSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Level name must be at least 2 characters')
    .transform((v) => v.toUpperCase()),
  description: z.string().trim().optional(),
});

export function LevelsPage() {
  const [levels, setLevels] = useState<Level[]>([]);
  const [loading, setLoading] = useState(true);

  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Level | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Level | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [nameError, setNameError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);

  const loadLevels = useCallback(async () => {
    setLoading(true);
    try {
      const data = await levelsService.getLevels();
      setLevels(data);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to load levels'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadLevels();
  }, [loadLevels]);

  const openCreate = () => {
    setName('');
    setDescription('');
    setNameError(undefined);
    setCreateOpen(true);
  };

  const openEdit = (level: Level) => {
    setName(level.name);
    setDescription(level.description ?? '');
    setNameError(undefined);
    setEditTarget(level);
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = levelSchema.safeParse({ name, description });
    if (!parsed.success) {
      setNameError(parsed.error.flatten().fieldErrors.name?.[0]);
      return;
    }

    setSubmitting(true);
    try {
      await levelsService.createLevel(parsed.data);
      toast.success('Level created successfully');
      setCreateOpen(false);
      void loadLevels();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to create level'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    const parsed = levelSchema.safeParse({ name, description });
    if (!parsed.success) {
      setNameError(parsed.error.flatten().fieldErrors.name?.[0]);
      return;
    }

    setSubmitting(true);
    try {
      await levelsService.updateLevel(editTarget.id, parsed.data);
      toast.success('Level updated successfully');
      setEditTarget(null);
      void loadLevels();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to update level'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSubmitting(true);
    try {
      await levelsService.deleteLevel(deleteTarget.id);
      toast.success('Level deleted');
      setDeleteTarget(null);
      void loadLevels();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to delete level'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Levels</h1>
          <p className="text-sm text-muted-foreground">Create and manage authorization levels (ADMIN only).</p>
        </div>
        <Button onClick={openCreate}>
          Create
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead>Name</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="w-[60px] text-right" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading levels...
                  </span>
                </TableCell>
              </TableRow>
            ) : levels.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                  No levels configured yet.
                </TableCell>
              </TableRow>
            ) : (
              levels.map((lvl) => (
                <TableRow key={lvl.id}>
                  <TableCell>
                    <Badge variant={getRoleBadgeVariant(lvl.name)}>{lvl.name}</Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{lvl.description || '—'}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {lvl.createdAt ? new Date(lvl.createdAt).toLocaleDateString() : '—'}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-accent"
                        aria-label={`Actions for ${lvl.name}`}
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openEdit(lvl)}>
                          <Pencil className="h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => setDeleteTarget(lvl)}
                          className="text-destructive hover:text-destructive focus:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Create Level Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Level</DialogTitle>
            <DialogDescription>Define a new role or access level.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4" noValidate>
            <div className="space-y-2">
              <Label htmlFor="level-name">Name</Label>
              <Input
                id="level-name"
                placeholder="e.g. SUPERVISOR"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              {nameError && <p className="text-xs text-destructive">{nameError}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="level-desc">Description (optional)</Label>
              <Input
                id="level-desc"
                placeholder="Short description of permissions"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Create
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Level Dialog */}
      <Dialog open={Boolean(editTarget)} onOpenChange={(open) => !open && setEditTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Level</DialogTitle>
            <DialogDescription>Update the level name or description.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEdit} className="space-y-4" noValidate>
            <div className="space-y-2">
              <Label htmlFor="edit-level-name">Name</Label>
              <Input id="edit-level-name" value={name} onChange={(e) => setName(e.target.value)} />
              {nameError && <p className="text-xs text-destructive">{nameError}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-level-desc">Description</Label>
              <Input id="edit-level-desc" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditTarget(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Level Dialog */}
      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Level</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete level <strong>{deleteTarget?.name}</strong>?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button type="button" variant="destructive" disabled={submitting} onClick={handleDelete}>
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
