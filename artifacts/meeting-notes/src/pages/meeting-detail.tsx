import { useState, useRef, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { useMeetings, Meeting, AgendaItem, Decision, ActionItem } from "@/hooks/use-meetings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, Check, CheckCircle2, Circle, Clock, Copy, Plus, Trash2 } from "lucide-react";
import { format, isPast, parseISO } from "date-fns";
import { useToast } from "@/hooks/use-toast";

export default function MeetingDetail() {
  const [, params] = useRoute("/meetings/:id");
  const [, setLocation] = useLocation();
  const { meetings, updateMeeting } = useMeetings();
  const { toast } = useToast();

  const meetingId = params?.id;
  const meeting = meetings.find(m => m.id === meetingId);

  if (!meeting) {
    return (
      <div className="max-w-4xl mx-auto py-24 text-center">
        <h2 className="text-2xl font-bold mb-4">Meeting not found</h2>
        <Button onClick={() => setLocation("/")}>Return to Dashboard</Button>
      </div>
    );
  }

  const handleUpdate = (updates: Partial<Meeting>) => {
    updateMeeting(meeting.id, updates);
  };

  const copyToClipboard = () => {
    let md = `# ${meeting.title}\n**Date:** ${format(new Date(meeting.date), "PPP")}\n**Attendees:** ${meeting.attendees.join(", ") || "None"}\n\n`;
    
    if (meeting.agendaItems.length > 0) {
      md += `## Agenda & Notes\n`;
      meeting.agendaItems.forEach(item => {
        md += `- **${item.title}**${item.duration ? ` (${item.duration}m)` : ''}\n`;
        if (item.notes) md += `  ${item.notes.replace(/\n/g, '\n  ')}\n`;
      });
      md += '\n';
    }

    if (meeting.decisions.length > 0) {
      md += `## Decisions\n`;
      meeting.decisions.forEach(d => {
        md += `- ${d.text}${d.madeBy ? ` (by ${d.madeBy})` : ''}\n`;
      });
      md += '\n';
    }

    if (meeting.actionItems.length > 0) {
      md += `## Action Items\n`;
      meeting.actionItems.forEach(a => {
        md += `- [${a.completed ? 'x' : ' '}] ${a.task}${a.assignee ? ` (@${a.assignee})` : ''}${a.dueDate ? ` 📅 ${a.dueDate}` : ''}\n`;
      });
    }

    navigator.clipboard.writeText(md);
    toast({
      title: "Copied to clipboard",
      description: "Meeting summary has been copied as markdown."
    });
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-6 pb-32">
      <div className="flex items-center justify-between mb-8">
        <Button 
          variant="ghost" 
          className="pl-0 hover:bg-transparent text-muted-foreground hover:text-foreground"
          onClick={() => setLocation("/")}
          data-testid="button-back"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Dashboard
        </Button>
        <Button variant="outline" onClick={copyToClipboard} data-testid="button-copy-notes">
          <Copy className="w-4 h-4 mr-2" />
          Copy Notes
        </Button>
      </div>

      <header className="mb-12">
        <input
          type="text"
          value={meeting.title}
          onChange={(e) => handleUpdate({ title: e.target.value })}
          className="text-4xl font-bold tracking-tight text-primary w-full bg-transparent border-0 border-b-2 border-transparent hover:border-border focus:border-primary focus:ring-0 px-0 rounded-none transition-colors mb-4 placeholder:text-muted-foreground focus:outline-none"
          placeholder="Meeting Title"
          data-testid="input-edit-title"
        />
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-muted-foreground">
          <div className="flex items-center gap-2">
            <input 
              type="date" 
              value={meeting.date}
              onChange={(e) => handleUpdate({ date: e.target.value })}
              className="bg-transparent border-none text-base font-medium focus:ring-0 p-0 focus:outline-none"
              data-testid="input-edit-date"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-medium text-sm">Attendees:</span>
            <input
              type="text"
              value={meeting.attendees.join(", ")}
              onChange={(e) => handleUpdate({ attendees: e.target.value.split(",").map(a => a.trim()).filter(Boolean) })}
              className="bg-transparent border-none focus:ring-0 p-0 min-w-[200px] text-base focus:outline-none"
              placeholder="Add attendees..."
              data-testid="input-edit-attendees"
            />
          </div>
        </div>
      </header>

      <div className="space-y-16">
        <AgendaSection meeting={meeting} onUpdate={handleUpdate} />
        <div className="grid md:grid-cols-2 gap-12">
          <DecisionsSection meeting={meeting} onUpdate={handleUpdate} />
          <ActionItemsSection meeting={meeting} onUpdate={handleUpdate} />
        </div>
      </div>
    </div>
  );
}

// Sub-components

function AgendaSection({ meeting, onUpdate }: { meeting: Meeting, onUpdate: (m: Partial<Meeting>) => void }) {
  const addItem = () => {
    onUpdate({
      agendaItems: [...meeting.agendaItems, { id: crypto.randomUUID(), title: "" }]
    });
  };

  const updateItem = (id: string, updates: Partial<AgendaItem>) => {
    onUpdate({
      agendaItems: meeting.agendaItems.map(a => a.id === id ? { ...a, ...updates } : a)
    });
  };

  const removeItem = (id: string) => {
    onUpdate({
      agendaItems: meeting.agendaItems.filter(a => a.id !== id)
    });
  };

  return (
    <section>
      <div className="flex items-center justify-between border-b border-border pb-2 mb-6">
        <h2 className="text-xl font-bold text-foreground">Agenda & Notes</h2>
        <Button variant="ghost" size="sm" onClick={addItem} data-testid="button-add-agenda">
          <Plus className="w-4 h-4 mr-2" /> Add Item
        </Button>
      </div>

      <div className="space-y-6">
        {meeting.agendaItems.length === 0 && (
          <p className="text-muted-foreground italic text-sm py-4">No agenda items added yet.</p>
        )}
        {meeting.agendaItems.map(item => (
          <div key={item.id} className="group relative bg-card border border-border rounded-xl p-5 shadow-sm" data-testid={`card-agenda-${item.id}`}>
            <Button 
              variant="ghost" 
              size="icon" 
              className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
              onClick={() => removeItem(item.id)}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
            
            <div className="flex gap-4 mb-3 pr-8">
              <Input
                value={item.title}
                onChange={(e) => updateItem(item.id, { title: e.target.value })}
                placeholder="Topic..."
                className="font-semibold text-lg border-0 bg-secondary/50 focus-visible:ring-primary px-3"
                data-testid={`input-agenda-title-${item.id}`}
              />
              <div className="w-32 shrink-0 relative">
                <Input
                  type="number"
                  value={item.duration || ""}
                  onChange={(e) => updateItem(item.id, { duration: e.target.value ? Number(e.target.value) : undefined })}
                  placeholder="Mins"
                  className="pl-8 border-0 bg-secondary/50 focus-visible:ring-primary"
                  data-testid={`input-agenda-duration-${item.id}`}
                />
                <Clock className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
            
            <Textarea
              value={item.notes || ""}
              onChange={(e) => updateItem(item.id, { notes: e.target.value })}
              placeholder="Notes, discussion points, key takeaways..."
              className="min-h-[100px] border-0 bg-transparent resize-y focus-visible:ring-primary placeholder:text-muted-foreground/60"
              data-testid={`textarea-agenda-notes-${item.id}`}
            />
          </div>
        ))}
      </div>
    </section>
  );
}

function DecisionsSection({ meeting, onUpdate }: { meeting: Meeting, onUpdate: (m: Partial<Meeting>) => void }) {
  const addItem = () => {
    onUpdate({
      decisions: [...meeting.decisions, { id: crypto.randomUUID(), text: "" }]
    });
  };

  const updateItem = (id: string, updates: Partial<Decision>) => {
    onUpdate({
      decisions: meeting.decisions.map(d => d.id === id ? { ...d, ...updates } : d)
    });
  };

  const removeItem = (id: string) => {
    onUpdate({
      decisions: meeting.decisions.filter(d => d.id !== id)
    });
  };

  return (
    <section>
      <div className="flex items-center justify-between border-b border-border pb-2 mb-6">
        <h2 className="text-xl font-bold text-foreground">Decisions</h2>
        <Button variant="ghost" size="sm" onClick={addItem} data-testid="button-add-decision">
          <Plus className="w-4 h-4 mr-2" /> Add
        </Button>
      </div>

      <div className="space-y-3">
        {meeting.decisions.length === 0 && (
          <p className="text-muted-foreground italic text-sm py-2">No decisions recorded.</p>
        )}
        {meeting.decisions.map(decision => (
          <div key={decision.id} className="group flex gap-2 items-start" data-testid={`card-decision-${decision.id}`}>
            <div className="w-2 h-2 mt-3 rounded-full bg-primary shrink-0" />
            <div className="flex-1 space-y-2 bg-secondary/30 rounded-lg p-3 border border-transparent group-hover:border-border transition-colors">
              <Input
                value={decision.text}
                onChange={(e) => updateItem(decision.id, { text: e.target.value })}
                placeholder="What was decided?"
                className="h-8 border-0 bg-transparent px-2 font-medium"
                data-testid={`input-decision-text-${decision.id}`}
              />
              <Input
                value={decision.madeBy || ""}
                onChange={(e) => updateItem(decision.id, { madeBy: e.target.value })}
                placeholder="Made by... (optional)"
                className="h-7 text-sm border-0 bg-transparent px-2 text-muted-foreground"
                data-testid={`input-decision-madeby-${decision.id}`}
              />
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground shrink-0 mt-1"
              onClick={() => removeItem(decision.id)}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ))}
      </div>
    </section>
  );
}

function ActionItemsSection({ meeting, onUpdate }: { meeting: Meeting, onUpdate: (m: Partial<Meeting>) => void }) {
  const addItem = () => {
    onUpdate({
      actionItems: [...meeting.actionItems, { id: crypto.randomUUID(), task: "", completed: false }]
    });
  };

  const updateItem = (id: string, updates: Partial<ActionItem>) => {
    onUpdate({
      actionItems: meeting.actionItems.map(a => a.id === id ? { ...a, ...updates } : a)
    });
  };

  const removeItem = (id: string) => {
    onUpdate({
      actionItems: meeting.actionItems.filter(a => a.id !== id)
    });
  };

  return (
    <section>
      <div className="flex items-center justify-between border-b border-border pb-2 mb-6">
        <h2 className="text-xl font-bold text-foreground">Action Items</h2>
        <Button variant="ghost" size="sm" onClick={addItem} data-testid="button-add-action">
          <Plus className="w-4 h-4 mr-2" /> Add Task
        </Button>
      </div>

      <div className="space-y-3">
        {meeting.actionItems.length === 0 && (
          <p className="text-muted-foreground italic text-sm py-2">No tasks assigned.</p>
        )}
        {meeting.actionItems.map(item => {
          const overdue = item.dueDate && !item.completed && isPast(parseISO(item.dueDate));
          return (
            <div key={item.id} className={`group flex gap-3 items-start p-3 rounded-lg border transition-colors ${item.completed ? 'bg-secondary/20 border-transparent opacity-60' : 'bg-card border-border hover:border-primary/30 shadow-sm'}`} data-testid={`card-action-${item.id}`}>
              <Checkbox 
                checked={item.completed} 
                onCheckedChange={(checked) => updateItem(item.id, { completed: !!checked })}
                className="mt-1.5 w-5 h-5 rounded-md"
                data-testid={`checkbox-action-${item.id}`}
              />
              <div className="flex-1 space-y-2 min-w-0">
                <Input
                  value={item.task}
                  onChange={(e) => updateItem(item.id, { task: e.target.value })}
                  placeholder="To do..."
                  className={`h-8 border-0 bg-transparent px-2 font-medium ${item.completed ? 'line-through text-muted-foreground' : ''}`}
                  data-testid={`input-action-task-${item.id}`}
                />
                <div className="flex gap-2 flex-wrap px-2">
                  <Input
                    value={item.assignee || ""}
                    onChange={(e) => updateItem(item.id, { assignee: e.target.value })}
                    placeholder="@assignee"
                    className="h-7 text-sm border-0 bg-secondary/50 w-24"
                    data-testid={`input-action-assignee-${item.id}`}
                  />
                  <Input
                    type="date"
                    value={item.dueDate || ""}
                    onChange={(e) => updateItem(item.id, { dueDate: e.target.value })}
                    className={`h-7 text-sm border-0 bg-secondary/50 w-36 ${overdue ? 'text-destructive font-semibold bg-destructive/10' : ''}`}
                    data-testid={`input-action-due-${item.id}`}
                  />
                </div>
              </div>
              <Button 
                variant="ghost" 
                size="icon" 
                className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground shrink-0 mt-1"
                onClick={() => removeItem(item.id)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
