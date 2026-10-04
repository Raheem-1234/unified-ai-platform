import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FolderOpen, Plus, MessageSquare, Image, AudioLines, Workflow, Trash2 } from 'lucide-react';
import { Button, EmptyState, Modal } from '@/components/ui';
import { MOCK_PROJECTS } from '@/mocks/data';
import { cn, formatRelativeTime } from '@/lib/utils';
import type { Project, ProjectType } from '@/types';

const typeIcons: Record<ProjectType, typeof MessageSquare> = {
  chat: MessageSquare,
  image: Image,
  audio: AudioLines,
  workflow: Workflow,
};

export function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>(MOCK_PROJECTS);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<ProjectType>('chat');
  const navigate = useNavigate();

  const handleCreate = () => {
    if (!newName.trim()) return;
    const project: Project = {
      id: `proj-${Date.now()}`,
      name: newName.trim(),
      type: newType,
      settings: {},
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setProjects([project, ...projects]);
    setShowCreate(false);
    setNewName('');
    navigate(`/app/studio/chat?project=${encodeURIComponent(project.name)}`);
  };

  const handleDelete = (id: string) => {
    setProjects(projects.filter((p) => p.id !== id));
  };

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary mb-2">Projects</h1>
          <p className="text-sm text-text-muted">Organize your AI work into projects.</p>
        </div>
        <Button size="sm" onClick={() => setShowCreate(true)}>
          <Plus className="w-3.5 h-3.5" /> New project
        </Button>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="w-5 h-5" />}
          title="No projects yet"
          description="Create your first project to organize your AI work."
          action={<Button size="sm" onClick={() => setShowCreate(true)}><Plus className="w-3.5 h-3.5" /> Create project</Button>}
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project, i) => {
            const Icon = typeIcons[project.type];
            return (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="group rounded-xl bg-surface-1 border border-border p-5 hover:border-border-strong transition-all duration-200 cursor-pointer"
                onClick={() => navigate(`/app/studio/chat?project=${encodeURIComponent(project.name)}`)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="w-9 h-9 rounded-lg bg-surface-3 border border-border flex items-center justify-center">
                    <Icon className="w-4 h-4 text-text-secondary" />
                  </div>
                  <button
                    onClick={(event) => { event.stopPropagation(); handleDelete(project.id); }}
                    className="p-1.5 rounded text-text-faint opacity-0 group-hover:opacity-100 hover:text-red-400 transition-all cursor-pointer"
                    aria-label="Delete project"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <h3 className="text-sm font-medium text-text-primary mb-1">{project.name}</h3>
                {project.description && (
                  <p className="text-xs text-text-muted mb-3 line-clamp-2">{project.description}</p>
                )}
                <div className="flex items-center gap-2 text-[10px] text-text-faint">
                  <span className="capitalize">{project.type}</span>
                  <span>·</span>
                  <span>{formatRelativeTime(project.updatedAt)}</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Create modal */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="New Project">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-text-secondary">Name</label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="My AI Project"
              className="w-full h-9 px-3 text-sm rounded-lg bg-surface-2 border border-border text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-1 focus:ring-accent"
              autoFocus
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-text-secondary">Type</label>
            <div className="grid grid-cols-4 gap-2">
              {(['chat', 'image', 'audio', 'workflow'] as ProjectType[]).map((type) => {
                const Icon = typeIcons[type];
                return (
                  <button
                    key={type}
                    onClick={() => setNewType(type)}
                    className={cn(
                      'flex flex-col items-center gap-1.5 p-3 rounded-lg text-xs transition-colors cursor-pointer',
                      newType === type ? 'bg-white text-black font-medium' : 'bg-surface-2 text-text-muted border border-border hover:text-text-secondary',
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="capitalize">{type}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button size="sm" onClick={handleCreate} disabled={!newName.trim()}>Create</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
