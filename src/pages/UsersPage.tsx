import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ChevronsUpDown,
  Download,
  Loader2,
  MoreHorizontal,
  Pencil,
  Plus,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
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
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAuth } from '@/context/AuthContext';
import { getApiErrorMessage } from '@/lib/api';
import { levelsService } from '@/services/levels.service';
import { usersService } from '@/services/users.service';
import type { Level, User } from '@/types';

const createUserSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  levelId: z.string().optional(),
});

const editUserSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Valid email is required'),
});

type SortKey = 'name' | 'email' | 'level' | 'createdAt';

export function UsersPage() {
  const { hasRole, user: currentUser } = useAuth();
  const isAdmin = hasRole('ADMIN');

  const [users, setUsers] = useState<User[]>([]);
  const [levels, setLevels] = useState<Level[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortBy, setSortBy] = useState<SortKey>('name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [visibleCols, setVisibleCols] = useState({
    name: true,
    email: true,
    level: true,
    createdAt: true,
  });

  // Dialog states
  const [createOpen, setCreateOpen] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [assignUser, setAssignUser] = useState<User | null>(null);
  const [deleteUserTarget, setDeleteUserTarget] = useState<User | null>(null);

  // Form states
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formLevelId, setFormLevelId] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string | undefined>>({});
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [usersData, levelsData] = await Promise.all([
        usersService.getUsers({ q: searchQuery, levelId: levelFilter }),
        levelsService.getLevels(),
      ]);
      setUsers(usersData);
      setLevels(levelsData);
      setPage(1);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to load users'));
    } finally {
      setLoading(false);
    }
  }, [searchQuery, levelFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadData]);

  const sortedUsers = useMemo(() => {
    const copy = [...users];
    copy.sort((a, b) => {
      let valA = '';
      let valB = '';
      if (sortBy === 'name') {
        valA = a.name.toLowerCase();
        valB = b.name.toLowerCase();
      } else if (sortBy === 'email') {
        valA = a.email.toLowerCase();
        valB = b.email.toLowerCase();
      } else if (sortBy === 'level') {
        valA = (a.level?.name ?? 'USER').toLowerCase();
        valB = (b.level?.name ?? 'USER').toLowerCase();
      } else {
        valA = a.createdAt ?? '';
        valB = b.createdAt ?? '';
      }
      if (valA < valB) return sortDir === 'asc' ? -1 : 1;
      if (valA > valB) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return copy;
  }, [users, sortBy, sortDir]);

  const toggleSort = (key: SortKey) => {
    if (sortBy === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortDir('asc');
    }
  };

  const toggleColumn = (key: keyof typeof visibleCols) => {
    setVisibleCols((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleExportCsv = () => {
    const headers = ['ID', 'Name', 'Email', 'Level', 'CreatedAt'];
    const rows = sortedUsers.map((u) => [u.id, u.name, u.email, u.level?.name ?? 'USER', u.createdAt ?? '']);
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'users-export.csv';
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Exported users to CSV');
  };

  const totalPages = Math.max(1, Math.ceil(sortedUsers.length / pageSize));
  const paginatedUsers = sortedUsers.slice((page - 1) * pageSize, page * pageSize);
  const isFiltered = Boolean(searchQuery.trim()) || levelFilter !== 'ALL';
  const visibleColCount = Object.values(visibleCols).filter(Boolean).length + (isAdmin ? 1 : 0);

  const openCreateDialog = () => {
    setFormName('');
    setFormEmail('');
    setFormPassword('');
    setFormLevelId(levels[0]?.id ?? '');
    setFormErrors({});
    setCreateOpen(true);
  };

  const openEditDialog = (target: User) => {
    setFormName(target.name);
    setFormEmail(target.email);
    setFormErrors({});
    setEditUser(target);
  };

  const openAssignDialog = (target: User) => {
    setFormLevelId(target.level?.id ?? target.levelId ?? levels[0]?.id ?? '');
    setAssignUser(target);
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = createUserSchema.safeParse({
      name: formName,
      email: formEmail,
      password: formPassword,
      levelId: formLevelId || undefined,
    });
    if (!parsed.success) {
      const fe = parsed.error.flatten().fieldErrors;
      setFormErrors({
        name: fe.name?.[0],
        email: fe.email?.[0],
        password: fe.password?.[0],
      });
      return;
    }

    setSubmitting(true);
    try {
      await usersService.createUser(parsed.data);
      toast.success('User created successfully');
      setCreateOpen(false);
      void loadData();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to create user'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editUser) return;
    const parsed = editUserSchema.safeParse({ name: formName, email: formEmail });
    if (!parsed.success) {
      const fe = parsed.error.flatten().fieldErrors;
      setFormErrors({ name: fe.name?.[0], email: fe.email?.[0] });
      return;
    }

    setSubmitting(true);
    try {
      await usersService.updateUser(editUser.id, parsed.data);
      toast.success('User updated successfully');
      setEditUser(null);
      void loadData();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to update user'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleAssignLevel = async (e: FormEvent) => {
    e.preventDefault();
    if (!assignUser || !formLevelId) return;

    setSubmitting(true);
    try {
      await usersService.assignLevel(assignUser.id, formLevelId);
      toast.success('User level updated');
      setAssignUser(null);
      void loadData();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to assign level'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteUserTarget) return;
    setSubmitting(true);
    try {
      await usersService.deleteUser(deleteUserTarget.id);
      toast.success('User deleted');
      setDeleteUserTarget(null);
      void loadData();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to delete user'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Users</h1>
          <p className="text-sm text-muted-foreground">
            {isAdmin ? 'Manage your users and their access levels here.' : 'Browse and search registered users.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleExportCsv}>
            Export
            <Download className="h-4 w-4" />
          </Button>
          {isAdmin && (
            <Button onClick={openCreateDialog}>
              Create
              <Plus className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Filter & View Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Input
            placeholder="Filter users..."
            className="h-8 w-full sm:w-[250px]"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Select value={levelFilter} onValueChange={setLevelFilter}>
            <SelectTrigger className="h-8 w-full sm:w-[150px] border-dashed">
              <SelectValue placeholder="Level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Levels</SelectItem>
              {levels.map((lvl) => (
                <SelectItem key={lvl.id} value={lvl.id}>
                  {lvl.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {isFiltered && (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-2 lg:px-3"
              onClick={() => {
                setSearchQuery('');
                setLevelFilter('ALL');
              }}
            >
              Reset
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger className="inline-flex h-8 items-center gap-2 rounded-md border bg-background px-3 text-xs font-medium shadow-xs hover:bg-accent">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            View
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {(
              [
                { key: 'name', label: 'Name' },
                { key: 'email', label: 'Email' },
                { key: 'level', label: 'Level' },
                { key: 'createdAt', label: 'Created' },
              ] as const
            ).map((col) => (
              <DropdownMenuItem key={col.key} onClick={() => toggleColumn(col.key)}>
                <Check className={`h-4 w-4 ${visibleCols[col.key] ? 'opacity-100' : 'opacity-0'}`} />
                <span>{col.label}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Bordered Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              {visibleCols.name && (
                <TableHead>
                  <button
                    type="button"
                    onClick={() => toggleSort('name')}
                    className="inline-flex items-center gap-1 hover:text-foreground cursor-pointer"
                  >
                    Name
                    <ChevronsUpDown className="h-3.5 w-3.5" />
                  </button>
                </TableHead>
              )}
              {visibleCols.email && (
                <TableHead>
                  <button
                    type="button"
                    onClick={() => toggleSort('email')}
                    className="inline-flex items-center gap-1 hover:text-foreground cursor-pointer"
                  >
                    Email
                    <ChevronsUpDown className="h-3.5 w-3.5" />
                  </button>
                </TableHead>
              )}
              {visibleCols.level && (
                <TableHead>
                  <button
                    type="button"
                    onClick={() => toggleSort('level')}
                    className="inline-flex items-center gap-1 hover:text-foreground cursor-pointer"
                  >
                    Level
                    <ChevronsUpDown className="h-3.5 w-3.5" />
                  </button>
                </TableHead>
              )}
              {visibleCols.createdAt && (
                <TableHead>
                  <button
                    type="button"
                    onClick={() => toggleSort('createdAt')}
                    className="inline-flex items-center gap-1 hover:text-foreground cursor-pointer"
                  >
                    Created
                    <ChevronsUpDown className="h-3.5 w-3.5" />
                  </button>
                </TableHead>
              )}
              {isAdmin && <TableHead className="w-[60px] text-right" />}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={Math.max(1, visibleColCount)} className="h-24 text-center text-muted-foreground">
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading users...
                  </span>
                </TableCell>
              </TableRow>
            ) : paginatedUsers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={Math.max(1, visibleColCount)} className="h-24 text-center text-muted-foreground">
                  No results.
                </TableCell>
              </TableRow>
            ) : (
              paginatedUsers.map((u) => {
                const roleName = u.level?.name ?? 'USER';
                const isSelf = u.id === currentUser?.id;
                return (
                  <TableRow key={u.id}>
                    {visibleCols.name && (
                      <TableCell className="font-medium">
                        {u.name}
                        {isSelf && <span className="ml-2 text-xs text-muted-foreground">(You)</span>}
                      </TableCell>
                    )}
                    {visibleCols.email && <TableCell className="text-muted-foreground">{u.email}</TableCell>}
                    {visibleCols.level && (
                      <TableCell>
                        <Badge variant={getRoleBadgeVariant(roleName)}>{roleName}</Badge>
                      </TableCell>
                    )}
                    {visibleCols.createdAt && (
                      <TableCell className="text-muted-foreground">
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                      </TableCell>
                    )}
                    {isAdmin && (
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-accent"
                            aria-label={`Actions for ${u.name}`}
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => openEditDialog(u)}>
                              <Pencil className="h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => openAssignDialog(u)}>
                              <ShieldCheck className="h-4 w-4" />
                              Assign Level
                            </DropdownMenuItem>
                            {!isSelf && (
                              <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  onClick={() => setDeleteUserTarget(u)}
                                  className="text-destructive hover:text-destructive focus:text-destructive"
                                >
                                  <Trash2 className="h-4 w-4" />
                                  Delete
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-1">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Select
            value={String(pageSize)}
            onValueChange={(val) => {
              setPageSize(Number(val));
              setPage(1);
            }}
          >
            <SelectTrigger className="h-8 w-[70px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="5">5</SelectItem>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="20">20</SelectItem>
            </SelectContent>
          </Select>
          <span>Rows per page</span>
        </div>

        <div className="flex items-center gap-4 text-sm">
          <span className="font-medium">
            Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon" className="h-8 w-8" disabled={page <= 1} onClick={() => setPage(1)}>
              <ChevronsLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              disabled={page >= totalPages}
              onClick={() => setPage(totalPages)}
            >
              <ChevronsRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Create User Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create User</DialogTitle>
            <DialogDescription>Add a new user account to the system.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4" noValidate>
            <div className="space-y-2">
              <Label htmlFor="create-name">Name</Label>
              <Input id="create-name" value={formName} onChange={(e) => setFormName(e.target.value)} />
              {formErrors.name && <p className="text-xs text-destructive">{formErrors.name}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-email">Email</Label>
              <Input id="create-email" type="email" value={formEmail} onChange={(e) => setFormEmail(e.target.value)} />
              {formErrors.email && <p className="text-xs text-destructive">{formErrors.email}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-password">Password</Label>
              <Input
                id="create-password"
                type="password"
                value={formPassword}
                onChange={(e) => setFormPassword(e.target.value)}
              />
              {formErrors.password && <p className="text-xs text-destructive">{formErrors.password}</p>}
            </div>
            <div className="space-y-2">
              <Label>Level</Label>
              <Select value={formLevelId} onValueChange={setFormLevelId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a level" />
                </SelectTrigger>
                <SelectContent>
                  {levels.map((lvl) => (
                    <SelectItem key={lvl.id} value={lvl.id}>
                      {lvl.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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

      {/* Edit User Dialog */}
      <Dialog open={Boolean(editUser)} onOpenChange={(open) => !open && setEditUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>Update user profile information.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEdit} className="space-y-4" noValidate>
            <div className="space-y-2">
              <Label htmlFor="edit-name">Name</Label>
              <Input id="edit-name" value={formName} onChange={(e) => setFormName(e.target.value)} />
              {formErrors.name && <p className="text-xs text-destructive">{formErrors.name}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-email">Email</Label>
              <Input id="edit-email" type="email" value={formEmail} onChange={(e) => setFormEmail(e.target.value)} />
              {formErrors.email && <p className="text-xs text-destructive">{formErrors.email}</p>}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditUser(null)}>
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

      {/* Assign Level Dialog */}
      <Dialog open={Boolean(assignUser)} onOpenChange={(open) => !open && setAssignUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Level</DialogTitle>
            <DialogDescription>Change the access level for {assignUser?.name}.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAssignLevel} className="space-y-4">
            <div className="space-y-2">
              <Label>Access Level</Label>
              <Select value={formLevelId} onValueChange={setFormLevelId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a level" />
                </SelectTrigger>
                <SelectContent>
                  {levels.map((lvl) => (
                    <SelectItem key={lvl.id} value={lvl.id}>
                      {lvl.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setAssignUser(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting || !formLevelId}>
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Assign Level
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={Boolean(deleteUserTarget)} onOpenChange={(open) => !open && setDeleteUserTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete User</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <strong>{deleteUserTarget?.name}</strong>? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDeleteUserTarget(null)}>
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
